export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

export interface ChatRequest {
  messages: Pick<ChatMessage, 'role' | 'content'>[];
}

export interface ChatResponse {
  reply: string;
  model: string;
}
