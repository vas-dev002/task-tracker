import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-health-health-and-neighboring-endpoints-still-work' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const response = await request.fetch(new URL(path, process.env.APP_BASE_URL_SMOKE).toString(), { method });
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.text();
  ctx.responseHeaders = response.headers();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response header {string} is exactly {string}', async ({ ctx }, name: string, value: string) => {
  expect((ctx.responseHeaders as Record<string, string>)[name.toLowerCase()]).toBe(value);
});

Then('the response JSON equals:', async ({ ctx }, expected: string) => {
  expect(JSON.parse(ctx.responseBody as string)).toMatchObject(JSON.parse(expected));
});

Then('the response body contains {string}', async ({ ctx }, expected: string) => {
  expect(ctx.responseBody).toContain(expected);
});

Then('the response JSON has the key {string}', async ({ ctx }, key: string) => {
  expect(JSON.parse(ctx.responseBody as string)).toHaveProperty(key);
});
