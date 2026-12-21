import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-search-a-search-finds-tasks-by-part-of-the-title-ignoring-case' });

When('I search the tasks for {string}', async ({ request, ctx }, search: string) => {
  const response = await request.get('/api/tasks', {
    params: { search },
  });

  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  const tasks = ctx.responseBody as Array<{ title?: unknown }>;
  expect(Array.isArray(tasks)).toBe(true);
  expect(tasks.some((task) => typeof task?.title === 'string' && task.title.includes(title))).toBe(true);
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  const tasks = ctx.responseBody as Array<{ title?: unknown }>;
  expect(Array.isArray(tasks)).toBe(true);
  expect(tasks.some((task) => typeof task?.title === 'string' && task.title.includes(title))).toBe(false);
});
