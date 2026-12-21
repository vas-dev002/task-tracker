import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-e2e-5605-new-endpoint-and-existing-routes-intact' });

const smokeUrl = (path: string) => new URL(path, process.env.APP_BASE_URL_SMOKE).toString();

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  ctx.response = await request.fetch(smokeUrl(path), { method });
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the response header {string} is exactly {string}', async ({ ctx }, name: string, value: string) => {
  expect(await ctx.response?.headers()).toMatchObject({ [name.toLowerCase()]: value });
});

Then('the response JSON has the key {string}', async ({ ctx }, key: string) => {
  expect(await ctx.response?.json()).toHaveProperty(key);
});

Then('the response JSON includes:', async ({ ctx }, expected: string) => {
  expect(await ctx.response?.json()).toMatchObject(JSON.parse(expected));
});

Then('the response JSON equals:', async ({ ctx }, expected: string) => {
  expect(await ctx.response?.json()).toMatchObject(JSON.parse(expected));
});
