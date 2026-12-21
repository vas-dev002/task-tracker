import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@service-date-get-date-returns-today-s-utc-date' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const response = await request.fetch(new URL(path, process.env.APP_BASE_URL_SMOKE).toString(), {
    method,
  });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseText = await response.text();
  ctx.responseBody = JSON.parse(ctx.responseText);
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response JSON has the key {string}', async ({ ctx }, key: string) => {
  const body = ctx.responseBody;
  expect(body).not.toBeNull();
  expect(typeof body).toBe('object');
  expect(body).toHaveProperty(key);
});

Then('the date in the answer is formatted as {string}', async ({ ctx }, format: string) => {
  const date = (ctx.responseBody as { date?: unknown } | undefined)?.date;
  expect(typeof date).toBe('string');
  const dateText = date as string;
  if (format === 'YYYY-MM-DD') {
    expect(dateText).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(`${dateText}T00:00:00Z`))).toBe(false);
    expect(new Date(`${dateText}T00:00:00Z`).toISOString().slice(0, 10)).toBe(dateText);
  } else {
    throw new Error(`Unsupported date format: ${format}`);
  }
});

Then(
  'the date in the answer is today\'s UTC date, allowing for a {string} minute midnight rollover',
  async ({ ctx }, minutesText: string) => {
    const date = (ctx.responseBody as { date?: unknown } | undefined)?.date;
    expect(typeof date).toBe('string');
    const now = new Date();
    const allowed = new Set<string>();
    for (let offset = 0; offset <= Number(minutesText); offset += 1) {
      allowed.add(new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10));
    }
    expect(allowed.has(date as string)).toBe(true);
  },
);
