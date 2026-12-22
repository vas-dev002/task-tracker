import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';
import { titleOfLength } from '../title-of-length';

const { Given, When, Then } = createBdd(test, { tags: '@task-validation-a-title-the-old-limit-allowed-is-now-refused' });

When('I create a task with a title of {int} characters', async ({ request, ctx }, length: number) => {
  const title = titleOfLength(`old-limit-${length}-`, length);
  ctx.createdTitle = title;

  const response = await request.post('/api/tasks', { data: { title } });
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, body: string) => {
  expect(ctx.response).toBeDefined();
  expect(ctx.response && ctx.response.status()).toBe(400);
  expect(await ctx.response!.json()).toEqual(JSON.parse(body));
});
