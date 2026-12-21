import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-time-time-and-health-endpoints-both-respond' });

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

Then('the response JSON has the key {string}', async ({ ctx }, key: string) => {
  expect(ctx.responseBody).toMatchObject({ [key]: expect.anything() });
});
