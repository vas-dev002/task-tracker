import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@service-uptime-uptime-returns-non-negative-numeric-seconds' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const url = new URL(path, process.env.APP_BASE_URL_SMOKE).toString();
  const response = await request.fetch(url, { method });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseText = await response.text();
  try {
    ctx.responseBody = JSON.parse(ctx.responseText);
  } catch {
    ctx.responseBody = ctx.responseText;
  }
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

Then('the uptime in the answer is a number, not a boolean, and is at least {int}', async ({ ctx }, minimum: number) => {
  const uptime = (ctx.responseBody as Record<string, unknown>).uptime_seconds;
  expect(typeof uptime).toBe('number');
  expect(uptime).not.toBeInstanceOf(Boolean);
  expect(uptime as number).toBeGreaterThanOrEqual(minimum);
});
