import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-sorting-an-unknown-sort-is-refused' });

When('I list the tasks sorted by {string}', async ({ request, ctx }, sort: string) => {
  const response = await request.get(`/api/tasks?sort=${encodeURIComponent(sort)}`);
  ctx.responseStatus = response.status();
  ctx.response = response;
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, expected: string) => {
  expect(await ctx.response!.json()).toEqual(JSON.parse(expected));
});
