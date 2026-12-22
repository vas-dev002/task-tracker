import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@bulk-complete-completing-no-tasks-is-refused' });

When('I complete no tasks', async ({ request, ctx }) => {
  ctx.response = await request.post('/api/tasks/complete', {
    data: { ids: [] },
  });
  ctx.responseStatus = ctx.response.status();
  ctx.responseBody = await ctx.response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, expectedBody: string) => {
  expect(ctx.responseBody).toEqual(JSON.parse(expectedBody));
});
