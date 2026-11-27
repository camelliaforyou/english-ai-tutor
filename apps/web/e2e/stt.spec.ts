import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const fakeStream = {
      getTracks: () => [{ stop: () => undefined }],
    };

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: async () => fakeStream,
      },
    });

    class FakeMediaRecorder {
      static isTypeSupported(type: string) {
        return type === 'audio/webm';
      }

      state = 'inactive';
      mimeType = 'audio/webm';

      ondataavailable: ((event: { data: Blob }) => void) | null = null;

      onstop: (() => void) | null = null;

      onerror: (() => void) | null = null;

      constructor(_stream: MediaStream, _options?: MediaRecorderOptions) {
        void _stream;
        void _options;
      }

      start() {
        this.state = 'recording';
      }

      stop() {
        this.state = 'inactive';

        this.ondataavailable?.({
          data: new Blob(['fake-audio'], {
            type: 'audio/webm',
          }),
        });

        this.onstop?.();
      }
    }

    Object.defineProperty(window, 'MediaRecorder', {
      configurable: true,
      value: FakeMediaRecorder,
    });
  });

  await page.goto('/');
});

test('transcribes speech into the chat input', async ({ page }) => {
  await page.route('http://localhost:8000/stt', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: {
        'access-control-allow-origin': '*',
      },
      body: JSON.stringify({
        text: 'Hello, how are you?',
        language: 'en',
      }),
    });
  });

  await page.getByRole('button', { name: 'Start recording' }).click();

  await expect(
    page.getByRole('button', { name: 'Stop recording' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Stop recording' }).click();

  await expect(page.getByRole('textbox', { name: 'Your message' })).toHaveValue(
    'Hello, how are you?',
  );

  await expect(page.getByTestId('message-user')).toHaveCount(0);
});

test('shows an error when STT fails', async ({ page }) => {
  await page.route('http://localhost:8000/stt', async (route) => {
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      headers: {
        'access-control-allow-origin': '*',
      },
      body: JSON.stringify({
        detail: 'Speech recognition is unavailable.',
      }),
    });
  });

  await page.getByRole('button', { name: 'Start recording' }).click();
  await page.getByRole('button', { name: 'Stop recording' }).click();

  await expect(
    page.getByRole('alert').filter({
      hasText: 'Speech recognition is unavailable.',
    }),
  ).toBeVisible();

  await expect(
    page.getByRole('button', { name: 'Start recording' }),
  ).toBeEnabled();
});

test('new chat clears the transcript', async ({ page }) => {
  await page.route('http://localhost:8000/stt', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: {
        'access-control-allow-origin': '*',
      },
      body: JSON.stringify({
        text: 'I am practicing English.',
        language: 'en',
      }),
    });
  });

  await page.getByRole('button', { name: 'Start recording' }).click();
  await page.getByRole('button', { name: 'Stop recording' }).click();

  const input = page.getByRole('textbox', {
    name: 'Your message',
  });

  await expect(input).toHaveValue('I am practicing English.');

  await page.getByRole('button', { name: 'New chat' }).click();

  await expect(input).toHaveValue('');
});
