import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-before-filter-tasks-without-a-due-date-are-left-out-even-when-nothing-else-matches' });

When('I list the tasks due before {string}', async ({ request, ctx }, dueBefore: string) => {
  const response = await request.get('/api/tasks', { params: { dueBefore } });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the list is empty', async ({ ctx }) => {
  expect(ctx.responseBody).toEqual([]);
});
