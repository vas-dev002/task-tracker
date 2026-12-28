import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test, type TaskFixture } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-status-filter-an-unknown-status-lists-every-task' });

When('I list the tasks with status {string}', async ({ request, ctx }, status: string) => {
  const response = await request.get('/api/tasks', {
    params: { status },
  });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.tasks = await response.json() as TaskFixture[];
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  expect(ctx.tasks.map((task) => task.title)).toContain(title);
});
