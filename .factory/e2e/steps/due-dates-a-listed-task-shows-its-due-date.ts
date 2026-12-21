import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@due-dates-a-listed-task-shows-its-due-date' });

Given('I created a task {string} due on {string}', async ({ request }, title: string, dueDate: string) => {
  const response = await request.post('/api/tasks', {
    data: { title, dueDate },
  });
  if (!response.ok()) {
    throw new Error(`POST /api/tasks failed: ${response.status()}`);
  }
});

When('I list the tasks', async ({ request, ctx }) => {
  const response = await request.get('/api/tasks');

  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the task {string} in the list is due on {string}', async ({ ctx }, title: string, dueDate: string) => {
  const tasks = ctx.responseBody as Array<{ title?: unknown; dueDate?: unknown }>;
  expect(tasks).toContainEqual(expect.objectContaining({ title, dueDate }));
});
