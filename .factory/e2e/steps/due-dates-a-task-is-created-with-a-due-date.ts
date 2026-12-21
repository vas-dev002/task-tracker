import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-dates-a-task-is-created-with-a-due-date' });

When(
  'I create a task {string} due on {string}',
  async ({ request, ctx }, title: string, dueDate: string) => {
    ctx.response = await request.post('/api/tasks', {
      data: { title, dueDate },
    });
    ctx.responseStatus = ctx.response.status();
    ctx.responseBody = await ctx.response.json();
  },
);

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the created task is due on {string}', async ({ ctx }, dueDate: string) => {
  expect(ctx.responseBody).toMatchObject({ dueDate });
});
