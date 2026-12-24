import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-before-filter-an-impossible-date-is-refused' });

When('I list the tasks due before {string}', async ({ request, ctx }, dueBefore: string) => {
  const response = await request.get('/api/tasks', { params: { dueBefore } });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseText = await response.text();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, body: string) => {
  expect(JSON.parse(ctx.responseText ?? '')).toEqual(JSON.parse(body));
});
