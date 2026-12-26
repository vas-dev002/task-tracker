import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-after-filter-both-date-filters-together-list-the-tasks-due-between-the-dates' });

When(
  'I list the tasks due after {string} and before {string}',
  async ({ request, ctx }, afterDate: string, beforeDate: string) => {
    ctx.response = await request.get(
      `/api/tasks?dueAfter=${encodeURIComponent(afterDate)}&dueBefore=${encodeURIComponent(beforeDate)}`,
    );
  },
);

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  expect(await ctx.response?.json()).toEqual(
    expect.arrayContaining([expect.objectContaining({ title })]),
  );
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  const tasks = await ctx.response?.json();
  expect(tasks).not.toEqual(expect.arrayContaining([expect.objectContaining({ title })]));
});
