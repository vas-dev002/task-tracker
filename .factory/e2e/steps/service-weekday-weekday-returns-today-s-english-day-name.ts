import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-weekday-weekday-returns-today-s-english-day-name' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const response = await request.fetch(new URL(path, process.env.APP_BASE_URL_SMOKE).toString(), { method });
  ctx.responseStatus = response.status();
  ctx.responseText = await response.text();
  ctx.response = response;
  try {
    ctx.responseBody = JSON.parse(ctx.responseText);
  } catch {
    ctx.responseBody = undefined;
  }
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response JSON has the key {string}', async ({ ctx }, key: string) => {
  expect(ctx.responseBody).toBeInstanceOf(Object);
  expect(Array.isArray(ctx.responseBody)).toBe(false);
  expect(ctx.responseBody).toHaveProperty(key);
});

Then("the {string} value in the answer is a full English day name matching today's UTC day, allowing for a midnight rollover", async ({ ctx }, key: string) => {
  const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const before = new Date().getUTCDay();
  const body = ctx.responseBody as Record<string, unknown>;
  const value = body[key];
  const after = new Date().getUTCDay();
  const allowed = new Set([names[(before + 6) % 7], names[(after + 6) % 7]]);
  expect(typeof value).toBe('string');
  expect(names).toContain(value);
  expect(allowed.has(value as string)).toBe(true);
});

Then('the response JSON includes:', async ({ ctx }, expectedJson: string) => {
  const expected = JSON.parse(expectedJson.replace('${first response weekday}', String(ctx.responseBody === undefined ? undefined : (ctx.responseBody as Record<string, unknown>).weekday)));
  expect(ctx.responseBody).toMatchObject(expected);
});
