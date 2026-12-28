import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test, type TaskFixture } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-status-filter-only-open-tasks-are-listed' });

When('I list the open tasks', async ({ request, ctx }) => {
  const response = await request.get('/api/tasks', {
    params: { status: 'open' },
  });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.tasks = await response.json() as TaskFixture[];
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  expect(ctx.tasks.map((task) => task.title)).toContain(title);
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  expect(ctx.tasks.map((task) => task.title)).not.toContain(title);
});

Then('no listed task is completed', async ({ ctx }) => {
  expect(ctx.tasks.some((task) => task.completed)).toBe(false);
});
