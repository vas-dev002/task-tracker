import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-ping-ping-answers-pong-while-health-stays-intact' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const url = new URL(path, process.env.APP_BASE_URL_SMOKE).toString();
  const response = await request.fetch(url, { method });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseText = await response.text();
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
  const body = JSON.parse(ctx.responseText ?? '') as Record<string, unknown>;
  expect(body).toHaveProperty(key);
});

Then('the response JSON equals:', async ({ ctx }, json: string) => {
  const body = JSON.parse(ctx.responseText ?? '') as Record<string, unknown>;
  const expected = JSON.parse(json) as Record<string, unknown>;
  expect(body).toMatchObject(expected);
});
