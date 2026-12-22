import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';
import { titleOfLength } from '../title-of-length';

const { Given, When, Then } = createBdd(test, { tags: '@task-validation-a-title-at-the-length-limit-is-accepted' });

When('I create a task with a title of {int} characters', async ({ request, ctx }, length: number) => {
  const title = titleOfLength(`limit-at-${length}-`, length);
  ctx.createdTitle = title;

  const response = await request.post('/api/tasks', { data: { title } });
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then("the created task's title has {int} characters", async ({ request, ctx }, length: number) => {
  const createdTitle = ctx.createdTitle as string;
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const tasks = (await response.json()) as { title: string }[];
  const task = tasks.find((item) => item.title === createdTitle);
  expect(task).toBeDefined();
  expect(task?.title).toHaveLength(length);
});
