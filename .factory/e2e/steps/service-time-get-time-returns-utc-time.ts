import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-time-get-time-returns-utc-time' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const url = new URL(path, process.env.APP_BASE_URL_SMOKE).toString();
  const response = method === 'GET' ? await request.get(url) : await request.fetch(url, { method });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseText = await response.text();
  ctx.responseBody = JSON.parse(ctx.responseText);
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response header {string} is exactly {string}', async ({ ctx }, name: string, value: string) => {
  expect(ctx.response?.headers()[name.toLowerCase()]).toBe(value);
});

Then('the response body contains {string}', async ({ ctx }, text: string) => {
  expect(ctx.responseText).toContain(text);
});

Then('the response JSON has the key {string}', async ({ ctx }, key: string) => {
  expect(ctx.responseBody).toMatchObject({ [key]: expect.anything() });
});

Then('the time in the answer is an ISO 8601 UTC timestamp', async ({ ctx }) => {
  const body = ctx.responseBody as Record<string, unknown>;
  const value = body.time;
  expect(typeof value).toBe('string');
  const timestamp = value as string;
  expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/);
  const parsed = new Date(timestamp);
  expect(parsed.toString()).not.toBe('Invalid Date');
  expect(timestamp.endsWith('Z') || parsed.getTimezoneOffset() === 0).toBe(true);
});
