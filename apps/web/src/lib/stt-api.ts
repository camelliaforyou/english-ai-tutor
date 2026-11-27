const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';

interface STTResponse {
  text: string;
  language: string;
}

export async function transcribeAudio(
  audio: Blob,
  signal?: AbortSignal,
): Promise<string> {
  const extension = audio.type.includes('mp4')
    ? 'mp4'
    : audio.type.includes('ogg')
      ? 'ogg'
      : 'webm';

  const formData = new FormData();

  formData.append('file', audio, `recording.${extension}`);

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/stt`, {
      method: 'POST',
      body: formData,
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }

    throw new Error('Cannot connect to the speech recognition server.');
  }

  if (!response.ok) {
    if (response.status === 413) {
      throw new Error('The recording is too large.');
    }

    if (response.status === 503) {
      throw new Error('Speech recognition is unavailable.');
    }

    throw new Error(`Speech recognition failed (${response.status}).`);
  }

  const data: STTResponse = await response.json();

  if (typeof data.text !== 'string') {
    throw new Error('Invalid speech recognition response.');
  }

  return data.text.trim();
}
