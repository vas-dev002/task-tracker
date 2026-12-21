import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-status-filter-only-completed-tasks-are-listed' });

When('I list the completed tasks', async ({ request, ctx }) => {
  const response = await request.get('/api/tasks', { params: { status: 'completed' } });
  if (!response.ok()) {
    throw new Error(`GET /api/tasks?status=completed failed: ${response.status()}`);
  }
  ctx.tasks = await response.json();
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  expect(ctx.tasks.map((task) => task.title)).toContain(title);
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  expect(ctx.tasks.map((task) => task.title)).not.toContain(title);
});

Then('every listed task is completed', async ({ ctx }) => {
  expect(ctx.tasks.every((task) => task.completed)).toBe(true);
});
