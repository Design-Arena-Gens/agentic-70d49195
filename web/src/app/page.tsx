"use client";

import { useState, useRef, useEffect, FormEvent } from "react";

type Role = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: Role;
  content: string;
  metadata?: Record<string, unknown> | null;
};

const introMessage: ChatMessage = {
  id: "intro",
  role: "assistant",
  content:
    "Hi! I'm your personal system agent. Ask me to inspect files, capture reminders, or share system status, and I'll handle it for you.",
};

const quickPrompts = [
  "Show me the system status",
  "List files in src",
  "Read file README.md",
  "Create a reminder to review pull requests tomorrow at 9am",
  "What can you do?",
];

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([introMessage]);
  const [pendingMessage, setPendingMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    viewportRef.current?.scrollTo({
      top: viewportRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pendingMessage.trim() || isSending) return;

    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content: pendingMessage.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setPendingMessage("");
    setIsSending(true);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Agent request failed");
      }

      const data = (await response.json()) as {
        reply: string;
        metadata?: Record<string, unknown> | null;
      };

      const assistantMessage: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: data.reply,
        metadata: data.metadata ?? null,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const assistantMessage: ChatMessage = {
        id: createId(),
        role: "assistant",
        content:
          error instanceof Error
            ? `I bumped into an issue: ${error.message}`
            : "I bumped into an unexpected issue.",
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setIsSending(false);
    }
  }

  function handlePromptClick(prompt: string) {
    setPendingMessage(prompt);
  }

  function clearConversation() {
    setMessages([introMessage]);
    setPendingMessage("");
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              Personal AI Agent
            </p>
            <h1 className="text-2xl font-semibold text-white">
              System Companion
            </h1>
          </div>
          <button
            className="rounded-md border border-white/20 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-white/40 hover:text-white"
            onClick={clearConversation}
            type="button"
          >
            Reset
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 pb-28 pt-8">
        <section className="grid gap-4 md:grid-cols-2">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handlePromptClick(prompt)}
              className="rounded-xl border border-white/5 bg-slate-900 px-4 py-3 text-left text-sm font-medium text-slate-200 transition hover:border-white/20 hover:bg-slate-800/80"
            >
              {prompt}
            </button>
          ))}
        </section>

        <section
          ref={viewportRef}
          className="flex-1 overflow-y-auto rounded-3xl border border-white/5 bg-slate-950/40 p-6 shadow-inner shadow-slate-900/60"
        >
          <div className="flex flex-col gap-6">
            {messages.map((message) => (
              <article
                key={message.id}
                className={`max-w-2xl rounded-2xl border px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  message.role === "user"
                    ? "ml-auto border-indigo-400/30 bg-indigo-500/10 text-indigo-100 shadow-indigo-900/30"
                    : "border-white/10 bg-white/5 text-slate-100 shadow-slate-900/30"
                }`}
              >
                <p className="whitespace-pre-line">{message.content}</p>
                {message.metadata && (
                  <MetadataCard metadata={message.metadata} />
                )}
              </article>
            ))}
            {isSending && (
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-slate-300" />
                Thinking…
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t border-white/10 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-6 py-5">
          <form onSubmit={sendMessage} className="relative">
            <input
              type="text"
              placeholder="Ask the agent to inspect files, log reminders, or check system status…"
              value={pendingMessage}
              onChange={(event) => setPendingMessage(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-900 py-4 pl-5 pr-32 text-sm text-white shadow-lg shadow-slate-900/40 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
            />
            <button
              type="submit"
              disabled={!pendingMessage.trim() || isSending}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-900/50 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-indigo-500/40 disabled:text-indigo-100/50"
            >
              Send
            </button>
          </form>
          <p className="text-xs text-slate-500">
            Powered by a deterministic function-calling agent. No external APIs required.
          </p>
        </div>
      </footer>
    </div>
  );
}

type MetadataProps = {
  metadata: Record<string, unknown>;
};

function MetadataCard({ metadata }: MetadataProps) {
  if (
    typeof metadata !== "object" ||
    metadata === null ||
    !("type" in metadata)
  ) {
    return null;
  }

  const kind = String(metadata.type);

  if (kind === "system-status") {
    return null;
  }

  if (kind === "reminder-created") {
    const reminder = (metadata as {
      reminder?: { title?: string; time?: string };
    }).reminder ?? { title: "Reminder", time: undefined };
    return (
      <div className="mt-3 rounded-lg border border-white/10 bg-slate-900/80 p-3 text-xs text-slate-300">
        <p className="font-semibold uppercase tracking-wide text-indigo-300">
          Reminder Saved
        </p>
        <p className="mt-1 text-slate-200">{reminder.title}</p>
        {reminder.time && (
          <p className="text-slate-400">Scheduled: {reminder.time}</p>
        )}
      </div>
    );
  }

  if (kind === "reminder-list") {
    const reminders =
      (metadata as { reminders?: { title: string; time?: string }[] })
        .reminders ?? [];
    return (
      <div className="mt-3 flex flex-col gap-2 rounded-lg border border-white/10 bg-slate-900/80 p-3 text-xs text-slate-300">
        <p className="font-semibold uppercase tracking-wide text-indigo-300">
          Reminders
        </p>
        <ul className="flex flex-col gap-1">
          {reminders.map((reminder) => (
            <li key={`${reminder.title}-${reminder.time ?? "none"}`}>
              <span className="text-slate-200">{reminder.title}</span>
              {reminder.time && (
                <span className="text-slate-400"> • {reminder.time}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return null;
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}
