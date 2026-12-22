import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test, type TaskFixture } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@task-validation-a-title-at-the-length-limit-is-accepted' });

When('I create a task with a title of {int} characters', async ({ request, ctx }, length: number) => {
  const title = 'atlimit-'.padEnd(length, 'x');
  ctx.response = await request.post('/api/tasks', {
    data: { title },
  });
  ctx.responseStatus = ctx.response.status();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then("the created task's title has {int} characters", async ({ request, ctx }, length: number) => {
  expect(ctx.response).toBeDefined();
  const created = (await ctx.response!.json()) as TaskFixture;
  expect(created.title).toHaveLength(length);
});
