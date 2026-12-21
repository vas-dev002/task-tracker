import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@service-uptime-uptime-grows-between-calls' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const url = new URL(path, process.env.APP_BASE_URL_SMOKE).toString();
  const response = await request.fetch(url, { method });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseText = await response.text();
  try {
    ctx.responseBody = JSON.parse(ctx.responseText);
  } catch {
    ctx.responseBody = ctx.responseText;
  }
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response JSON has the key {string}', async ({ ctx }, key: string) => {
  expect(ctx.responseBody).toMatchObject({ [key]: expect.anything() });
});

When('the client waits {string} second', async ({ ctx }, seconds: string) => {
  const firstUptime = (ctx.responseBody as Record<string, unknown>).uptime_seconds;
  ctx.firstUptime = firstUptime;
  await new Promise((resolve) => setTimeout(resolve, Number(seconds) * 1000));
});

Then('the uptime in the first answer is a number of at least {int}', async ({ ctx }, minimum: number) => {
  const uptime = ctx.firstUptime;
  expect(typeof uptime).toBe('number');
  expect(uptime as number).toBeGreaterThanOrEqual(minimum);
});

Then('the uptime in the second answer is a number of at least {int}', async ({ ctx }, minimum: number) => {
  const uptime = (ctx.responseBody as Record<string, unknown>).uptime_seconds;
  expect(typeof uptime).toBe('number');
  expect(uptime as number).toBeGreaterThanOrEqual(minimum);
});

Then('the uptime in the second answer is strictly greater than the uptime in the first answer', async ({ ctx }) => {
  const firstUptime = ctx.firstUptime as number;
  const secondUptime = (ctx.responseBody as Record<string, unknown>).uptime_seconds as number;
  expect(secondUptime).toBeGreaterThan(firstUptime);
});
