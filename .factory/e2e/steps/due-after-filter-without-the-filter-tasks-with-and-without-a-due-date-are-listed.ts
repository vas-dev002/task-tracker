import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-after-filter-without-the-filter-tasks-with-and-without-a-due-date-are-listed' });

When('I list the tasks without a date filter', async ({ request, ctx }) => {
  ctx.response = await request.get('/api/tasks');
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  expect(await ctx.response?.json()).toEqual(
    expect.arrayContaining([expect.objectContaining({ title })]),
  );
});
