import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-after-filter-a-task-due-on-the-date-itself-is-not-listed' });

When('I list the tasks due after {string}', async ({ request, ctx }, date: string) => {
  ctx.response = await request.get(`/api/tasks?dueAfter=${encodeURIComponent(date)}`);
});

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
