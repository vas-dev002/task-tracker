import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@missing-tasks-an-unknown-task-id-is-not-found' });

When('I request the task with id {string}', async ({ request, ctx }, id: string) => {
  ctx.response = await request.get(`/api/tasks/${id}`);
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  const response = ctx.response as Awaited<ReturnType<typeof import('@playwright/test').request.get>>;
  expect(response.status()).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, expectedBody: string) => {
  const response = ctx.response as Awaited<ReturnType<typeof import('@playwright/test').request.get>>;
  expect(await response.json()).toEqual(JSON.parse(expectedBody));
});
