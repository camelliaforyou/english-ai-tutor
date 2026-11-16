import { expect, test } from '@playwright/test';

test.describe('English AI Tutor Chat', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('http://localhost:8000/chat', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: {
          'access-control-allow-origin': '*',
        },
        body: JSON.stringify({
          reply: 'Hello! How was your day?',
          model: 'qwen3.5:9b',
        }),
      });
    });

    await page.goto('/');
  });

  test('shows the initial chat screen', async ({ page }) => {
    await expect(
      page.getByRole('heading', {
        name: 'English AI Tutor',
      }),
    ).toBeVisible();

    await expect(page.getByText('Ready to practice English?')).toBeVisible();

    await expect(
      page.getByRole('textbox', { name: 'Your message' }),
    ).toBeVisible();
  });

  test('sends a message and displays AI response', async ({ page }) => {
    const input = page.getByRole('textbox', {
      name: 'Your message',
    });

    await input.fill('Hello!');
    await page.getByRole('button', { name: 'Send' }).click();

    await expect(page.getByTestId('message-user')).toContainText('Hello!');

    await expect(page.getByTestId('message-assistant')).toContainText(
      'Hello! How was your day?',
    );

    await expect(input).toHaveValue('');
  });

  test('sends a message with Enter', async ({ page }) => {
    const input = page.getByRole('textbox', {
      name: 'Your message',
    });

    await input.fill('Good morning!');
    await input.press('Enter');

    await expect(page.getByTestId('message-user')).toContainText(
      'Good morning!',
    );
  });

  test('keeps conversation history', async ({ page }) => {
    const requests: unknown[] = [];

    await page.unroute('http://localhost:8000/chat');

    await page.route('http://localhost:8000/chat', async (route) => {
      const body = route.request().postDataJSON();
      requests.push(body);

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: {
          'access-control-allow-origin': '*',
        },
        body: JSON.stringify({
          reply: 'That sounds great!',
          model: 'qwen3.5:9b',
        }),
      });
    });

    const input = page.getByRole('textbox', {
      name: 'Your message',
    });

    await input.fill('Hello!');
    await input.press('Enter');

    await expect(page.getByTestId('message-assistant')).toHaveCount(1);

    await input.fill('I am learning English.');
    await input.press('Enter');

    await expect(page.getByTestId('message-assistant')).toHaveCount(2);

    expect(requests).toHaveLength(2);

    expect(requests[1]).toEqual({
      messages: [
        { role: 'user', content: 'Hello!' },
        { role: 'assistant', content: 'That sounds great!' },
        { role: 'user', content: 'I am learning English.' },
      ],
    });
  });

  test('starts a new conversation', async ({ page }) => {
    const input = page.getByRole('textbox', {
      name: 'Your message',
    });

    await input.fill('Hello!');
    await input.press('Enter');

    await expect(page.getByTestId('message-assistant')).toBeVisible();

    await page.getByRole('button', { name: 'New chat' }).click();

    await expect(page.getByTestId('message-user')).toHaveCount(0);

    await expect(page.getByTestId('message-assistant')).toHaveCount(0);

    await expect(page.getByText('Ready to practice English?')).toBeVisible();
  });

  test('shows an error when API fails', async ({ page }) => {
    await page.unroute('http://localhost:8000/chat');

    await page.route('http://localhost:8000/chat', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        headers: {
          'access-control-allow-origin': '*',
        },
        body: JSON.stringify({
          detail: 'LLM service is unavailable',
        }),
      });
    });

    const input = page.getByRole('textbox', {
      name: 'Your message',
    });

    await input.fill('Hello!');
    await input.press('Enter');

    await expect(
      page.getByRole('alert').filter({
        hasText: 'The local AI model is unavailable.',
      }),
    ).toBeVisible();

    await expect(input).toBeEnabled();

    await expect(page.getByTestId('message-user')).toHaveCount(0);
  });

  test('does not send empty messages', async ({ page }) => {
    const sendButton = page.getByRole('button', {
      name: 'Send',
    });

    await expect(sendButton).toBeDisabled();

    await page.getByRole('textbox', { name: 'Your message' }).fill('   ');

    await expect(sendButton).toBeDisabled();
  });
});
