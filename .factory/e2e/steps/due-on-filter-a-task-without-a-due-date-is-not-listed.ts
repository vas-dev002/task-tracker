import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-on-filter-a-task-without-a-due-date-is-not-listed' });

When('I list the tasks due on {string}', async ({ request, ctx }, dueDate: string) => {
  ctx.response = await request.get('/api/tasks', {
    params: { dueOn: dueDate },
  });
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  const tasks = await ctx.response?.json();
  expect(tasks).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ title }),
    ]),
  );
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  const tasks = await ctx.response?.json();
  expect(tasks).not.toEqual(
    expect.arrayContaining([
      expect.objectContaining({ title }),
    ]),
  );
});
