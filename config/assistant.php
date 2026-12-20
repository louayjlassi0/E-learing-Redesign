<?php

return [
    // Which service answers: gemini (free tier), groq, openrouter, ollama (free, runs on your computer) or anthropic (paid).
    'provider' => env('ASSISTANT_PROVIDER', 'gemini'),

    // The key stays on the server in .env and is never sent to the browser.
    'api_key' => env('ASSISTANT_API_KEY'),
    'anthropic_key' => env('ANTHROPIC_API_KEY'), // still accepted when the provider is anthropic

    // Gemini only: if the main model is overloaded, these are tried next (comma separated).
    'fallback_models' => env('ASSISTANT_FALLBACK_MODELS', 'gemini-flash-lite-latest,gemini-2.5-flash'),

    // Optional overrides
    'model' => env('ASSISTANT_MODEL'),
    'base_url' => env('ASSISTANT_BASE_URL'),

    // Default settings of each provider
    'providers' => [
        'gemini' => ['model' => 'gemini-flash-latest', 'base_url' => 'https://generativelanguage.googleapis.com/v1beta', 'needs_key' => true],
        'groq' => ['model' => 'llama-3.3-70b-versatile', 'base_url' => 'https://api.groq.com/openai/v1', 'needs_key' => true],
        'openrouter' => ['model' => 'meta-llama/llama-3.3-70b-instruct:free', 'base_url' => 'https://openrouter.ai/api/v1', 'needs_key' => true],
        'ollama' => ['model' => 'llama3.2', 'base_url' => 'http://localhost:11434/v1', 'needs_key' => false],
        'anthropic' => ['model' => 'claude-haiku-5-5', 'base_url' => 'https://api.anthropic.com/v1', 'needs_key' => true],
    ],

    // Messages one student can send per day (protects free quotas and budgets).
    'daily_limit' => (int) env('ASSISTANT_DAILY_LIMIT', 40),
];
