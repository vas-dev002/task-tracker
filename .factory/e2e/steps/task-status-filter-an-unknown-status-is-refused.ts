import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-status-filter-an-unknown-status-is-refused' });

When('I list the tasks with status {string}', async ({ request, ctx }, status: string) => {
  ctx.response = await request.get(`/api/tasks?status=${encodeURIComponent(status)}`);
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  await expect(ctx.response?.status()).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, expectedBody: string) => {
  await expect(await ctx.response?.json()).toEqual(JSON.parse(expectedBody));
});
