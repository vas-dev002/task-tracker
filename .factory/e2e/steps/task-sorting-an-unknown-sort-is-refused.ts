import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

// The scenario "An unknown sort is refused" was dropped from the feature when
// the rule changed (an unknown sort now lists by title), so no scenario carries
// this step file's tag and it no longer runs; the steps live on in
// task-sorting-an-unknown-sort-lists-by-title.ts.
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
