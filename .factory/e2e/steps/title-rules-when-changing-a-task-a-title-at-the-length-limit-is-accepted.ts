import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@title-rules-when-changing-a-task-a-title-at-the-length-limit-is-accepted' });

When('I change the title of the task {string} to a title of {int} characters', async ({ request, ctx }, _title: string, length: number) => {
  const response = await request.patch(`/api/tasks/${ctx.taskId}`, {
    data: { title: 'x'.repeat(length) },
  });
  ctx.responseStatus = response.status();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the task I created now has the title of {int} characters', async ({ request, ctx }, length: number) => {
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const tasks = await response.json();
  const task = tasks.find((item: { id?: number }) => String(item.id) === ctx.taskId);
  expect(task?.title).toHaveLength(length);
});
