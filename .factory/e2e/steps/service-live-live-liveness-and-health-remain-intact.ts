import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-live-live-liveness-and-health-remain-intact' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  ctx.response = await request.fetch(new URL(path, process.env.APP_BASE_URL_SMOKE).toString(), {
    method,
  });
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect((ctx.response as { status: () => number }).status()).toBe(status);
});

Then('the response header {string} is exactly {string}', async ({ ctx }, name: string, value: string) => {
  expect((ctx.response as { headers: () => Record<string, string> }).headers()[name]).toBe(value);
});

Then('the response body contains {string}', async ({ ctx }, text: string) => {
  const response = ctx.response as { text: () => Promise<string> };
  expect(await response.text()).toContain(text);
});

Then('the response JSON includes:', async ({ ctx }, json: string) => {
  const response = ctx.response as { json: () => Promise<unknown> };
  expect(await response.json()).toMatchObject(JSON.parse(json));
});
