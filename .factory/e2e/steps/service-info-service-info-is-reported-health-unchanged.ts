import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@service-info-service-info-is-reported-health-unchanged' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const baseUrl = process.env.APP_BASE_URL_SMOKE;
  if (!baseUrl) {
    throw new Error('APP_BASE_URL_SMOKE is not set');
  }
  const url = new URL(path, baseUrl).toString();
  const response = await request.fetch(url, { method });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseText = await response.text();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response header {string} is exactly {string}', async ({ ctx }, name: string, value: string) => {
  expect(ctx.response).toBeDefined();
  expect(ctx.response!.headers()[name.toLowerCase()]).toBe(value);
});

Then('the response body contains {string}', async ({ ctx }, value: string) => {
  expect(ctx.responseText).toContain(value);
});

Then('the response JSON includes:', async ({ ctx }, expected: string) => {
  expect(ctx.responseText).toBeDefined();
  const body = JSON.parse(ctx.responseText!);
  expect(body).toMatchObject(JSON.parse(expected));
});

Then('the response JSON equals:', async ({ ctx }, expected: string) => {
  expect(ctx.responseText).toBeDefined();
  const body = JSON.parse(ctx.responseText!);
  expect(body).toMatchObject(JSON.parse(expected));
});
