import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@title-rules-when-changing-a-task-a-task-can-be-completed-without-giving-a-title' });

When('I mark the task {string} as completed without giving a title', async ({ request, ctx }, _title: string) => {
  const response = await request.patch(`/api/tasks/${ctx.taskId}`, {
    data: { completed: true },
  });
  ctx.responseStatus = response.status();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the task {string} is completed', async ({ request, ctx }, title: string) => {
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const tasks = await response.json();
  const task = tasks.find((item: { id?: number }) => String(item.id) === ctx.taskId);
  expect(task).toMatchObject({ title, completed: true });
});
