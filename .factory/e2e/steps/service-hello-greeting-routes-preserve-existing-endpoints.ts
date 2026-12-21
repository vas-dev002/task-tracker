import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, {
  tags: '@service-hello-greeting-routes-preserve-existing-endpoints',
});

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const response = await request.fetch(
    new URL(path, process.env.APP_BASE_URL_SMOKE).toString(),
    { method },
  );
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
  expect(ctx.responseBody).toBeInstanceOf(Object);
  expect(ctx.responseBody).not.toBeNull();
  expect(ctx.responseBody).toHaveProperty(key);
});

Then('the response JSON includes:', async ({ ctx }, expectedJson: string) => {
  expect(ctx.responseBody).toMatchObject(JSON.parse(expectedJson));
});
