import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-before-filter-the-date-filter-works-together-with-the-status-filter' });

When('I list the open tasks due before {string}', async ({ request, ctx }, dueBefore: string) => {
  const response = await request.get('/api/tasks', { params: { dueBefore, completed: 'false' } });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  const tasks = ctx.responseBody as Array<{ title: string }>;
  expect(tasks.map((task) => task.title)).toContain(title);
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  const tasks = ctx.responseBody as Array<{ title: string }>;
  expect(tasks.map((task) => task.title)).not.toContain(title);
});
