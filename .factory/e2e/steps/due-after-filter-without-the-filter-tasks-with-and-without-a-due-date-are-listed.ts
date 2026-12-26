import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-after-filter-without-the-filter-tasks-with-and-without-a-due-date-are-listed' });

When('I list the tasks without a date filter', async ({ request, ctx }) => {
  const response = await request.get('/api/tasks');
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
