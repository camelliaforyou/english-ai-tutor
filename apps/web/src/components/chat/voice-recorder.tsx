'use client';

import { useEffect, useRef, useState } from 'react';

import { transcribeAudio } from '@/lib/stt-api';

interface VoiceRecorderProps {
  disabled: boolean;
  onTranscript: (text: string) => void;
  onError: (message: string) => void;
}

const MAX_RECORDING_MS = 30_000;

type RecorderStatus = 'idle' | 'recording' | 'transcribing';

function getSupportedMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') {
    return undefined;
  }

  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];

  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

export function VoiceRecorder({
  disabled,
  onTranscript,
  onError,
}: VoiceRecorderProps) {
  const [status, setStatus] = useState<RecorderStatus>('idle');

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const startingRef = useRef(false);

  const isRecording = status === 'recording';
  const isTranscribing = status === 'transcribing';

  function stopTracks() {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    streamRef.current = null;
  }

  function clearRecordingTimer() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      clearRecordingTimer();
      abortRef.current?.abort();

      const recorder = recorderRef.current;

      if (recorder && recorder.state !== 'inactive') {
        recorder.onstop = null;
        recorder.stop();
      }

      stopTracks();
    };
  }, []);

  async function startRecording() {
    if (startingRef.current || status !== 'idle' || disabled) {
      return;
    }

    startingRef.current = true;

    try {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        throw new Error('Audio recording is not supported in this browser.');
      }

      const mimeType = getSupportedMimeType();

      if (!mimeType) {
        throw new Error('No supported audio recording format was found.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;

      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onerror = () => {
        clearRecordingTimer();
        stopTracks();

        if (mountedRef.current) {
          setStatus('idle');
          onError('Audio recording failed.');
        }
      };

      recorder.onstop = async () => {
        clearRecordingTimer();
        stopTracks();

        if (!mountedRef.current) return;

        const audio = new Blob(chunks, {
          type: recorder.mimeType,
        });

        if (audio.size === 0) {
          setStatus('idle');
          onError('No audio was recorded.');
          return;
        }

        setStatus('transcribing');

        const controller = new AbortController();
        abortRef.current = controller;

        try {
          const text = await transcribeAudio(audio, controller.signal);

          if (!mountedRef.current || controller.signal.aborted) {
            return;
          }

          if (!text) {
            onError('No speech was detected. Please try again.');
            return;
          }

          onTranscript(text);
        } catch (error) {
          if (!mountedRef.current || controller.signal.aborted) {
            return;
          }

          onError(
            error instanceof Error
              ? error.message
              : 'Speech recognition failed.',
          );
        } finally {
          if (mountedRef.current) {
            setStatus('idle');
          }

          if (abortRef.current === controller) {
            abortRef.current = null;
          }
        }
      };

      recorder.start();
      setStatus('recording');

      timerRef.current = setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, MAX_RECORDING_MS);
    } catch (error) {
      stopTracks();

      if (mountedRef.current) {
        setStatus('idle');
        onError(
          error instanceof Error ? error.message : 'Microphone access failed.',
        );
      }
    } finally {
      startingRef.current = false;
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;

    if (recorder?.state === 'recording') {
      recorder.stop();
    }
  }

  return (
    <button
      type="button"
      aria-label={isRecording ? 'Stop recording' : 'Start recording'}
      aria-pressed={isRecording}
      disabled={disabled || isTranscribing}
      onClick={isRecording ? stopRecording : startRecording}
      className={`flex h-11 shrink-0 items-center justify-center rounded-xl px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        isRecording
          ? 'bg-red-600 text-white hover:bg-red-700'
          : 'border border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
      }`}
    >
      {isRecording ? 'Stop' : isTranscribing ? 'Processing...' : '🎙️'}
    </button>
  );
}
