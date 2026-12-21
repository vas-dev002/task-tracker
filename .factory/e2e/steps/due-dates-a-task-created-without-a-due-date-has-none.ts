import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-dates-a-task-created-without-a-due-date-has-none' });

When('I create a task titled {string}', async ({ request, ctx }, title: string) => {
  ctx.response = await request.post('/api/tasks', {
    data: { title },
  });
  ctx.responseStatus = ctx.response.status();
  ctx.responseBody = await ctx.response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the created task has no due date', async ({ ctx }) => {
  expect(ctx.responseBody).toMatchObject({ dueDate: null });
});
