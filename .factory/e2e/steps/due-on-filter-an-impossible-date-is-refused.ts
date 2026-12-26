import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-on-filter-an-impossible-date-is-refused' });

When('I list the tasks due on {string}', async ({ request, ctx }, dueDate: string) => {
  ctx.response = await request.get('/api/tasks', {
    params: { dueOn: dueDate },
  });
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, expectedBody: string) => {
  const body = await ctx.response?.json();
  expect(body).toEqual(JSON.parse(expectedBody));
});
