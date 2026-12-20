import { useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { cx } from '@/Components/UI';
import { postJson } from '@/Components/assistantApi';

/* ---------- Tiny and safe Markdown: paragraphs, lists, **bold**, `code` and code blocks ---------- */

function inline(text, prefix) {
    const parts = [];
    const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
    let last = 0;
    let n = 0;
    let m;

    while ((m = regex.exec(text)) !== null) {
        if (m.index > last) parts.push(text.slice(last, m.index));
        const token = m[0];
        parts.push(
            token.startsWith('`')
                ? <code key={`${prefix}-${n++}`} className="rounded bg-graphite-100 px-1 py-0.5 text-[0.85em]">{token.slice(1, -1)}</code>
                : <strong key={`${prefix}-${n++}`}>{token.slice(2, -2)}</strong>
        );
        last = m.index + token.length;
    }
    if (last < text.length) parts.push(text.slice(last));
    return parts;
}

const LIST_ITEM = /^\s*([-*•]|\d+[.)])\s+/;

export function RichText({ text }) {
    const blocks = [];

    text.split('```').forEach((chunk, ci) => {
        if (ci % 2 === 1) {
            const code = chunk.replace(/^[a-zA-Z0-9+#-]*\n/, '').replace(/\n$/, '');
            blocks.push(
                <pre key={`c${ci}`} className="my-2 overflow-x-auto rounded-xl bg-graphite-900 p-3 text-xs text-graphite-100"><code>{code}</code></pre>
            );
            return;
        }

        chunk.split(/\n{2,}/).forEach((para, pi) => {
            const lines = para.split('\n').filter((l) => l.trim() !== '');
            if (!lines.length) return;
            const key = `${ci}-${pi}`;

            if (lines.every((l) => LIST_ITEM.test(l))) {
                const ordered = /^\s*\d+[.)]/.test(lines[0]);
                const Tag = ordered ? 'ol' : 'ul';
                blocks.push(
                    <Tag key={key} className={cx('my-2 ml-5 grid gap-1', ordered ? 'list-decimal' : 'list-disc')}>
                        {lines.map((l, li) => <li key={li}>{inline(l.replace(LIST_ITEM, ''), `${key}-${li}`)}</li>)}
                    </Tag>
                );
            } else if (/^#{1,4}\s+/.test(para)) {
                blocks.push(<p key={key} className="my-2 font-bold">{inline(para.replace(/^#{1,4}\s+/, ''), key)}</p>);
            } else {
                blocks.push(<p key={key} className="my-2 whitespace-pre-line">{inline(para, key)}</p>);
            }
        });
    });

    return <div className="text-sm leading-relaxed">{blocks}</div>;
}

/* ---------- Chat panel ---------- */

const SUGGESTIONS = [
    'Explain this lesson in simple words',
    'Give me an example',
    'Summarize it in 5 points',
    'Ask me 3 practice questions',
];

export default function StudyAssistant({ lessonId, lessonTitle, open, onOpenChange }) {
    const { assistantReady } = usePage().props;
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const listRef = useRef(null);
    const inputRef = useRef(null);

    // Keep the newest message in view inside the chat box only (the page itself does not scroll)
    useEffect(() => {
        const list = listRef.current;
        if (list) list.scrollTop = list.scrollHeight;
    }, [messages, loading, open]);

    useEffect(() => {
        if (open) inputRef.current?.focus({ preventScroll: true });
    }, [open]);

    const ask = async (history) => {
        setError('');
        setLoading(true);

        const result = await postJson(route('student.assistant.lesson', lessonId), { messages: history.slice(-12) });

        setLoading(false);

        if (result.ok) setMessages([...history, { role: 'assistant', content: result.data.reply }]);
        else setError(result.message);
    };

    const send = (raw) => {
        const text = raw.trim();
        if (!text || loading) return;

        const next = [...messages, { role: 'user', content: text }];
        setMessages(next);
        setInput('');
        ask(next);
    };

    const canRetry = messages.length > 0 && messages[messages.length - 1].role === 'user';
    const retry = () => {
        if (!loading && canRetry) ask(messages);
    };

    const onKey = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send(input);
        }
    };

    return (
        <section id="assistant" aria-label="Study assistant" className="panel mt-6 overflow-hidden">
            <div className="flex flex-wrap items-center gap-4 px-5 py-4">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-graphite-900 text-coral-300">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7Z" /></svg>
                </span>
                <div className="min-w-0 flex-1">
                    <h2 className="font-display text-xl font-bold">Study assistant</h2>
                    <p className="text-sm text-graphite-500">Stuck on {lessonTitle}? Ask a question and get a clear explanation.</p>
                </div>
                <button type="button" className={open ? 'btn btn-sm' : 'btn btn-primary btn-sm'} aria-expanded={open} aria-controls="assistant-chat" onClick={() => onOpenChange(!open)}>
                    {open ? 'Close' : 'Ask a question'}
                </button>
            </div>

            {open && (
                <div id="assistant-chat" className="border-t border-graphite-100">
                    <div ref={listRef} className="h-80 space-y-3 overflow-y-auto bg-graphite-50 px-5 py-4" aria-live="polite">
                        {!assistantReady ? (
                            <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-900">
                                The study assistant is not set up yet. An administrator needs to add the API key to the server.
                            </p>
                        ) : messages.length === 0 ? (
                            <div>
                                <p className="text-sm text-graphite-700">Hi! Ask me anything about this lesson. I can explain, give examples or quiz you.</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {SUGGESTIONS.map((s) => (
                                        <button key={s} type="button" onClick={() => send(s)}
                                            className="rounded-full border border-graphite-200 bg-white px-3 py-1.5 text-xs font-semibold text-graphite-700 transition hover:-translate-y-0.5 hover:border-coral-500">
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            messages.map((m, i) => (
                                <div key={i} className={cx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                                    <div className={cx('max-w-[88%] rounded-2xl px-4 py-2.5', m.role === 'user' ? 'bg-graphite-900 text-white' : 'border border-graphite-100 bg-white text-graphite-800')}>
                                        {m.role === 'user' ? <p className="whitespace-pre-line text-sm">{m.content}</p> : <RichText text={m.content} />}
                                    </div>
                                </div>
                            ))
                        )}

                        {loading && (
                            <div className="flex justify-start" role="status" aria-label="The assistant is writing">
                                <div className="flex gap-1.5 rounded-2xl border border-graphite-100 bg-white px-4 py-3">
                                    {[0, 1, 2].map((d) => (
                                        <span key={d} className="anim-bob h-2 w-2 rounded-full bg-coral-500" style={{ animationDelay: `${d * 0.18}s` }} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-900" role="alert">
                                <p>{error}</p>
                                {canRetry && <button type="button" onClick={retry} className="mt-2 font-semibold underline">Try again</button>}
                            </div>
                        )}
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t border-graphite-100 bg-white p-3">
                        <div className="flex items-end gap-2">
                            <textarea
                                ref={inputRef}
                                rows={1}
                                maxLength={1500}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={onKey}
                                disabled={!assistantReady}
                                placeholder="Ask a question..."
                                aria-label="Your question"
                                className="input max-h-28 flex-1 resize-none rounded-2xl"
                            />
                            <button className="btn btn-primary h-10 w-10 flex-none !p-0" disabled={loading || !assistantReady || !input.trim()} aria-label="Send">
                                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                            </button>
                        </div>
                        <p className="mt-2 text-center text-[11px] text-graphite-400">AI can make mistakes. Check important facts with your teacher.</p>
                    </form>
                </div>
            )}
        </section>
    );
}
