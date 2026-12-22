import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@task-validation-a-blank-title-is-refused' });

When('I create a task titled {string}', async ({ request, ctx }, title: string) => {
  ctx.response = await request.post('/api/tasks', {
    data: { title },
  });
  ctx.responseStatus = ctx.response.status();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, body: string) => {
  expect(ctx.response).toBeDefined();
  expect(ctx.response && ctx.response.status()).toBe(400);
  expect(await ctx.response!.json()).toEqual(JSON.parse(body));
});
