export interface STTResponse {
  transcript: string;
  language: string;
  language_probability: number;
  duration: number;
}

export interface STTErrorResponse {
  detail: string;
}
