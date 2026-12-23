import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@title-rules-when-changing-a-task-a-title-over-the-length-limit-is-refused-and-the-task-keeps-its-title' });

When('I change the title of the task {string} to a title of {int} characters', async ({ request, ctx }, _title: string, length: number) => {
  const response = await request.patch(`/api/tasks/${ctx.taskId}`, {
    data: { title: 'x'.repeat(length) },
  });
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, body: string) => {
  expect(ctx.responseBody).toEqual(JSON.parse(body));
});

Then('the task I created still has the title {string}', async ({ request, ctx }, title: string) => {
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const tasks = await response.json();
  const task = tasks.find((item: { id?: number }) => String(item.id) === ctx.taskId);
  expect(task).toMatchObject({ title });
});
