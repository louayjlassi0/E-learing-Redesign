<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class Assistant
{
    public static function provider(): string
    {
        $name = (string) config('assistant.provider');

        return array_key_exists($name, config('assistant.providers')) ? $name : 'gemini';
    }

    private static function setting(string $key): mixed
    {
        $provider = self::provider();

        return config("assistant.{$key}") ?: config("assistant.providers.{$provider}.{$key}");
    }

    private static function apiKey(): ?string
    {
        $key = config('assistant.api_key');

        if (! filled($key) && self::provider() === 'anthropic') {
            $key = config('assistant.anthropic_key');
        }

        return filled($key) ? $key : null;
    }

    public static function ready(): bool
    {
        $needsKey = (bool) config('assistant.providers.' . self::provider() . '.needs_key');

        return ! $needsKey || self::apiKey() !== null;
    }

    /**
     * Sends a conversation to the chosen provider and returns the text of the answer.
     *
     * @param  array<int, array{role: string, content: string}>  $messages
     */
    public function reply(string $system, array $messages, int $maxTokens = 900): string
    {
        if (! self::ready()) {
            throw new AssistantException('The study assistant is not set up yet. Ask the administrator to add the API key.', 503);
        }

        try {
            return match (self::provider()) {
                'gemini' => $this->gemini($system, $messages, $maxTokens),
                'anthropic' => $this->anthropic($system, $messages, $maxTokens),
                default => $this->openAiStyle($system, $messages, $maxTokens),
            };
        } catch (ConnectionException $e) {
            throw new AssistantException('The assistant could not be reached. Try again in a moment.', 502);
        }
    }

    /* ---------- Google Gemini (free tier) ---------- */

    private function gemini(string $system, array $messages, int $maxTokens): string
    {
        // The main model first, then the fallbacks. A busy model (429, 500, 503, 504) is retried once, then we move on.
        $models = array_values(array_unique(array_filter(array_merge(
            [self::setting('model')],
            array_map('trim', explode(',', (string) config('assistant.fallback_models')))
        ))));

        $last = null;

        foreach ($models as $model) {
            for ($attempt = 1; $attempt <= 2; $attempt++) {
                $response = $this->geminiRequest($model, $system, $messages, $maxTokens);

                if ($response->successful()) {
                    $text = collect($response->json('candidates.0.content.parts', []))->pluck('text')->filter()->implode("\n");

                    if (trim($text) === '' && $response->json('promptFeedback.blockReason')) {
                        throw new AssistantException('The assistant cannot answer that question. Try asking it another way.', 422);
                    }

                    if (trim($text) !== '') {
                        return trim($text);
                    }

                    $last = $response; // empty answer: try again or move on
                    continue;
                }

                $last = $response;

                if (in_array($response->status(), [429, 500, 503, 504], true)) {
                    if ($attempt < 2) {
                        usleep(1_200_000);
                    }
                    continue;
                }

                break; // 404 (unknown model) moves on to the next model; other errors are handled below
            }

            if ($last && in_array($last->status(), [400, 401, 403], true)) {
                break; // the request or the key is wrong: other models will not help
            }
        }

        if ($last && ! $last->successful()) {
            $this->check($last);
        }

        throw new AssistantException('The assistant gave an empty answer. Please try again.', 502);
    }

    private function geminiRequest(string $model, string $system, array $messages, int $maxTokens): Response
    {
        $url = rtrim(self::setting('base_url'), '/') . '/models/' . $model . ':generateContent';

        return Http::timeout(30)->acceptJson()
            ->withHeaders(['x-goog-api-key' => self::apiKey()])
            ->post($url, [
                'systemInstruction' => ['parts' => [['text' => $system]]],
                'contents' => array_map(fn ($m) => [
                    'role' => $m['role'] === 'assistant' ? 'model' : 'user',
                    'parts' => [['text' => $m['content']]],
                ], $messages),
                // Some Gemini models "think" before answering and that uses output tokens, so leave room.
                'generationConfig' => ['maxOutputTokens' => max($maxTokens, 2048)],
            ]);
    }

    /* ---------- Groq, OpenRouter, Ollama and any OpenAI-compatible service ---------- */

    private function openAiStyle(string $system, array $messages, int $maxTokens): string
    {
        $http = Http::timeout(120)->acceptJson();

        if (self::apiKey()) {
            $http = $http->withToken(self::apiKey());
        }

        $response = $http->post(rtrim(self::setting('base_url'), '/') . '/chat/completions', [
            'model' => self::setting('model'),
            'max_tokens' => $maxTokens,
            'messages' => array_merge([['role' => 'system', 'content' => $system]], $messages),
        ]);

        $this->check($response);

        return $this->finish((string) $response->json('choices.0.message.content', ''));
    }

    /* ---------- Anthropic (paid) ---------- */

    private function anthropic(string $system, array $messages, int $maxTokens): string
    {
        $response = Http::timeout(60)->acceptJson()
            ->withHeaders(['x-api-key' => self::apiKey(), 'anthropic-version' => '2023-06-01'])
            ->post(rtrim(self::setting('base_url'), '/') . '/messages', [
                'model' => self::setting('model'),
                'max_tokens' => $maxTokens,
                'system' => $system,
                'messages' => $messages,
            ]);

        $this->check($response);

        return $this->finish(collect($response->json('content', []))->where('type', 'text')->pluck('text')->implode("\n"));
    }

    /* ---------- Helpers ---------- */

    private function finish(string $text): string
    {
        if (trim($text) === '') {
            throw new AssistantException('The assistant gave an empty answer. Please try again.', 502);
        }

        return trim($text);
    }

    private function check(Response $response): void
    {
        if ($response->successful()) {
            return;
        }

        $detail = $response->json('error.message') ?? $response->json('error') ?? $response->json('message');
        $detail = is_string($detail) ? $detail : json_encode($detail);

        Log::warning('Assistant API error', [
            'provider' => self::provider(),
            'status' => $response->status(),
            'body' => Str::limit($response->body(), 600),
        ]);

        $message = match (true) {
            in_array($response->status(), [401, 403], true) => 'The assistant key is invalid or not allowed. Check ASSISTANT_API_KEY in the .env file.',
            $response->status() === 404 => 'The assistant model was not found. Check ASSISTANT_MODEL in the .env file.',
            $response->status() === 429 => 'The assistant is busy or the free limit was reached. Try again in a moment.',
            in_array($response->status(), [500, 503, 504], true) => 'The free AI service is very busy right now. Wait a few seconds and click Try again.',
            default => 'The assistant had a problem. Please try again.',
        };

        // While developing (APP_DEBUG=true) show what the provider said, to help you fix the setup.
        if (config('app.debug') && filled($detail)) {
            $message .= ' (' . Str::limit($detail, 220) . ')';
        }

        throw new AssistantException($message, 502);
    }
}
