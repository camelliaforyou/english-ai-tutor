'use client';

import { useEffect, useRef, useState } from 'react';

import { ChatInput } from './chat-input';
import { ChatMessage } from './chat-message';

import { sendChatMessage } from '@/lib/api';
import type { ChatMessage as ChatMessageType } from '@/types/chat';

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState(0);

  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessageType[]>([]);
  const pendingRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  async function handleSend(content: string) {
    if (pendingRef.current) return;

    const userMessage: ChatMessageType = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    };

    const nextMessages = [...messagesRef.current, userMessage];

    if (nextMessages.length > 30) {
      setError('Conversation limit reached. Start a new chat.');
      return;
    }

    pendingRef.current = true;
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    setIsLoading(true);
    setError(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await sendChatMessage(nextMessages, controller.signal);

      if (controller.signal.aborted) return;

      const assistantMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.reply,
      };

      messagesRef.current = [...nextMessages, assistantMessage];
      setMessages(messagesRef.current);
    } catch (caughtError) {
      if (controller.signal.aborted) return;

      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'An unexpected error occurred.';

      messagesRef.current = nextMessages.slice(0, -1);
      setMessages(messagesRef.current);
      setError(message);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        pendingRef.current = false;
        setIsLoading(false);
      }
    }
  }

  function handleNewChat() {
    abortRef.current?.abort();
    abortRef.current = null;
    pendingRef.current = false;
    messagesRef.current = [];

    setMessages([]);
    setIsLoading(false);
    setError(null);
    setSessionId((previous) => previous + 1);
  }

  return (
    <section className="flex h-full min-h-0 w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 shadow-sm">
      <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-5 py-4">
        <div>
          <h1 className="text-lg font-bold text-zinc-900">English AI Tutor</h1>
          <p className="text-xs text-zinc-500">
            Practice English with your local AI
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          className="rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
        >
          New chat
        </button>
      </header>

      <div
        aria-label="Conversation"
        role="log"
        aria-live="polite"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-6"
      >
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl">
              💬
            </div>

            <h2 className="text-xl font-semibold text-zinc-900">
              Ready to practice English?
            </h2>

            <p className="max-w-sm text-sm leading-6 text-zinc-500">
              Start with a simple greeting. Your AI tutor will help you keep the
              conversation going.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {isLoading && (
          <div role="status" className="text-sm text-zinc-500">
            Tutor is thinking...
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="border-t border-zinc-200 bg-white p-4 sm:p-5">
        {error && (
          <div
            role="alert"
            className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <ChatInput
          key={sessionId}
          onSend={handleSend}
          disabled={isLoading || messages.length >= 30}
        />

        <p className="mt-3 text-center text-xs text-zinc-400">
          Local-first · Powered by Ollama
        </p>
      </div>
    </section>
  );
}
