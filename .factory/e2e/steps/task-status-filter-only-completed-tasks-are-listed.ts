import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-status-filter-only-completed-tasks-are-listed' });

When('I list the completed tasks', async ({ request, ctx }) => {
  const response = await request.get('/api/tasks', { params: { status: 'completed' } });
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  expect(ctx.responseStatus).toBe(200);
  expect(ctx.responseBody as Array<{ title: string }>).toContainEqual(expect.objectContaining({ title }));
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  expect(ctx.responseStatus).toBe(200);
  const tasks = ctx.responseBody as Array<{ title: string }>;
  expect(tasks.filter((task) => task.title === title)).toHaveLength(0);
});

Then('every listed task is completed', async ({ ctx }) => {
  expect(ctx.responseStatus).toBe(200);
  const tasks = ctx.responseBody as Array<{ completed: boolean }>;
  expect(tasks.length).toBeGreaterThan(0);
  expect(tasks.every((task) => task.completed === true)).toBe(true);
});
