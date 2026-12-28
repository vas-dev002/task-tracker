import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-status-filter-an-unknown-status-lists-every-task' });

When('I list the tasks with status {string}', async ({ request, ctx }, status: string) => {
  const response = await request.get('/api/tasks', { params: { status } });
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  expect(ctx.responseStatus).toBe(200);
  expect(ctx.responseBody as Array<{ title: string }>).toContainEqual(expect.objectContaining({ title }));
});
