import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@missing-tasks-a-known-task-is-still-returned-by-its-id' });

Given('a task {string} was stored through the API', async ({ request, ctx }, title: string) => {
  const response = await request.post('/api/tasks', {
    data: { title },
  });
  if (!response.ok()) {
    throw new Error(`POST /api/tasks failed: ${response.status()}`);
  }
  const task = await response.json();
  ctx.taskId = task.id;
});

When('I request that task by its id', async ({ request, ctx }) => {
  const response = await request.get(`/api/tasks/${ctx.taskId}`);
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the returned task has the title {string}', async ({ ctx }, title: string) => {
  expect(ctx.responseBody).toMatchObject({ title });
});
