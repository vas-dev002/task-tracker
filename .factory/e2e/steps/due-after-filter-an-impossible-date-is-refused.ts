import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-after-filter-an-impossible-date-is-refused' });

When('I list the tasks due after {string}', async ({ request, ctx }, date: string) => {
  ctx.response = await request.get(`/api/tasks?dueAfter=${encodeURIComponent(date)}`);
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, expectedBody: string) => {
  expect(await ctx.response?.json()).toEqual(JSON.parse(expectedBody));
});
