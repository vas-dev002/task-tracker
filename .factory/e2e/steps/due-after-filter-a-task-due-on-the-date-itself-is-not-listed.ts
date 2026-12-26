import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@due-after-filter-a-task-due-on-the-date-itself-is-not-listed' });

When('I list the tasks due after {string}', async ({ request, ctx }, dueAfter: string) => {
  const response = await request.get('/api/tasks', {
    params: { dueAfter },
  });
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  expect(Array.isArray(ctx.responseBody)).toBe(true);
  expect(ctx.responseBody as Array<{ title: string }>).toContainEqual(expect.objectContaining({ title }));
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  expect(Array.isArray(ctx.responseBody)).toBe(true);
  expect(ctx.responseBody as Array<{ title: string }>).not.toContainEqual(expect.objectContaining({ title }));
});
