import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@missing-tasks-a-known-task-is-still-returned-by-its-id' });

Given('a task {string} was stored through the API', async ({ request }, title: string) => {
  const response = await request.post('/api/tasks', {
    data: { title },
  });
  if (!response.ok()) {
    throw new Error(`POST /api/tasks failed: ${response.status()}`);
  }
  const task = await response.json();
  if (!task?.id) {
    throw new Error('POST /api/tasks did not return a task id');
  }
  globalThis.__missingTasksKnownId = task.id;
});

When('I request that task by its id', async ({ request, ctx }) => {
  const id = globalThis.__missingTasksKnownId;
  if (!id) {
    throw new Error('No task id was stored');
  }
  ctx.response = await request.get(`/api/tasks/${id}`);
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  const response = ctx.response as Awaited<ReturnType<typeof import('@playwright/test').request.get>>;
  expect(response.status()).toBe(status);
});

Then('the returned task has the title {string}', async ({ ctx }, title: string) => {
  const response = ctx.response as Awaited<ReturnType<typeof import('@playwright/test').request.get>>;
  expect(await response.json()).toEqual(expect.objectContaining({ title }));
});

declare global {
  var __missingTasksKnownId: string | undefined;
}
