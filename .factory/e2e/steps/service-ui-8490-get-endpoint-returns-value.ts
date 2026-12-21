import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-ui-8490-get-endpoint-returns-value' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const url = new URL(path, process.env.APP_BASE_URL_SMOKE).toString();
  ctx.response = await request.fetch(url, { method });
  ctx.responseStatus = ctx.response.status();
  ctx.responseText = await ctx.response.text();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response JSON equals:', async ({ ctx }, expectedJson: string) => {
  expect(ctx.responseText).toBeDefined();
  const body = JSON.parse(ctx.responseText as string);
  expect(body).toMatchObject(JSON.parse(expectedJson));
});
