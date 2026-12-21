import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@missing-tasks-an-unknown-task-id-is-not-found' });

When('I request the task with id {string}', async ({ request, ctx }, id: string) => {
  const response = await request.get(`/api/tasks/${id}`);
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, expected: string) => {
  expect(ctx.responseBody).toEqual(JSON.parse(expected));
});
