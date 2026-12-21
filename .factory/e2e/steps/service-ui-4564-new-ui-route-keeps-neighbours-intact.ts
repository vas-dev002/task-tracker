import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-ui-4564-new-ui-route-keeps-neighbours-intact' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const url = new URL(path, process.env.APP_BASE_URL_SMOKE).toString();
  ctx.response = await request.fetch(url, { method });
  ctx.responseStatus = ctx.response.status();
  ctx.responseText = await ctx.response.text();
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
  const body = JSON.parse(ctx.responseText ?? '');
  expect(body).toHaveProperty(key);
});

Then('the response JSON equals:', async ({ ctx }, expectedJson: string) => {
  expect(JSON.parse(ctx.responseText ?? '')).toMatchObject(JSON.parse(expectedJson));
});
