'use client';

import { useState, type KeyboardEvent, type SubmitEvent } from 'react';

import { VoiceRecorder } from './voice-recorder';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const canSend = value.trim().length > 0 && !disabled;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSend) return;

    onSend(value.trim());
    setValue('');
    setVoiceError(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function handleTranscript(text: string) {
    setValue((previous) =>
      previous.trim() ? `${previous.trim()} ${text}` : text,
    );
    setVoiceError(null);
  }

  return (
    <div className="space-y-3">
      {voiceError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {voiceError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm"
      >
        <VoiceRecorder
          disabled={disabled}
          onTranscript={handleTranscript}
          onError={setVoiceError}
        />

        <textarea
          aria-label="Your message"
          placeholder="Write or speak in English..."
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          maxLength={4000}
          rows={2}
          className="max-h-40 min-h-12 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={!canSend}
          className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-zinc-300"
        >
          Send
        </button>
      </form>
    </div>
  );
}
