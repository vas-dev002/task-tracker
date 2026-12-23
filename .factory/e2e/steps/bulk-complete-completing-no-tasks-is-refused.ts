import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@bulk-complete-completing-no-tasks-is-refused' });

When('I complete no tasks', async ({ request, ctx }) => {
  ctx.response = await request.post('/api/tasks/complete', { data: { ids: [] } });
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, body: string) => {
  expect(await ctx.response?.json()).toEqual(JSON.parse(body));
});
