import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-search-a-search-nothing-matches-returns-an-empty-list' });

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

Then('the list is empty', async ({ ctx }) => {
  expect(ctx.responseBody).toEqual([]);
});
