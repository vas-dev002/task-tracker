import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@tasks-api-a-created-task-is-listed' });

When('I list the tasks', async ({ request, ctx }) => {
  const response = await request.get('/api/tasks');
  ctx.tasksResponse = response;
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  const response = ctx.tasksResponse as Awaited<ReturnType<typeof test.request.get>>;
  const tasks = (await response.json()) as Array<{ id: unknown; title: string; completed: boolean }>;
  expect(tasks).toContainEqual(expect.objectContaining({ title }));
});

Then('the task {string} is not completed', async ({ ctx }, title: string) => {
  const response = ctx.tasksResponse as Awaited<ReturnType<typeof test.request.get>>;
  const tasks = (await response.json()) as Array<{ id: unknown; title: string; completed: boolean }>;
  const task = tasks.find((candidate) => candidate.title === title);
  expect(task).toBeDefined();
  expect(task?.completed).toBe(false);
});
