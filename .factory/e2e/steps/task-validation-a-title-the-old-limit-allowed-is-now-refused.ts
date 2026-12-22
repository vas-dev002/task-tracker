import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@task-validation-a-title-the-old-limit-allowed-is-now-refused' });

When('I create a task with a title of {int} characters', async ({ request, ctx }, length: number) => {
  const prefix = 'old-limit-200-';
  const title = prefix + 'x'.repeat(length - prefix.length);

  const response = await request.post('/api/tasks', { data: { title } });
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, body: string) => {
  expect(ctx.responseBody).toEqual(JSON.parse(body));
});
