import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-health-existing-health-endpoint-still-succeeds' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const response = await request.fetch(new URL(path, process.env.APP_BASE_URL_SMOKE).toString(), { method });
  ctx.responseStatus = response.status();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});
