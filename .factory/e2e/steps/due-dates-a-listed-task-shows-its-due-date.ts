import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-dates-a-listed-task-shows-its-due-date' });

When('I list the tasks', async ({ request, ctx }) => {
  const response = await request.get('/api/tasks');

  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the task {string} in the list is due on {string}', async ({ ctx }, title: string, dueDate: string) => {
  const tasks = ctx.responseBody as Array<{ title?: unknown; dueDate?: unknown }>;
  expect(tasks).toContainEqual(expect.objectContaining({ title, dueDate }));
});
