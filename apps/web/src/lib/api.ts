import type { ChatMessage, ChatRequest, ChatResponse } from '@/types/chat';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';

export class ChatApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ChatApiError';
  }
}

export async function sendChatMessage(
  messages: ChatMessage[],
  signal?: AbortSignal,
): Promise<ChatResponse> {
  const payload: ChatRequest = {
    messages: messages.map(({ role, content }) => ({
      role,
      content,
    })),
  };

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }

    throw new ChatApiError(
      'Cannot connect to the server. Check that FastAPI is running.',
    );
  }

  if (!response.ok) {
    throw new ChatApiError(
      response.status === 503
        ? 'The local AI model is unavailable.'
        : `Request failed (${response.status}).`,
      response.status,
    );
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new ChatApiError('The server returned invalid JSON.');
  }

  if (
    typeof data !== 'object' ||
    data === null ||
    !('reply' in data) ||
    typeof data.reply !== 'string' ||
    !data.reply.trim() ||
    !('model' in data) ||
    typeof data.model !== 'string'
  ) {
    throw new ChatApiError('The server returned an invalid response.');
  }

  return {
    reply: data.reply,
    model: data.model,
  };
}
