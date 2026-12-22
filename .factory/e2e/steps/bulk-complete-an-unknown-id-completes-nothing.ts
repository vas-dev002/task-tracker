import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@bulk-complete-an-unknown-id-completes-nothing' });

When('I complete the task {string} together with the unknown id {string}', async ({ request, ctx }, title: string, unknownId: string) => {
  const listResponse = await request.get('/api/tasks');
  if (!listResponse.ok()) {
    throw new Error(`GET /api/tasks failed: ${listResponse.status()}`);
  }
  const tasks = await listResponse.json() as Array<{ id: string; title: string }>;
  const task = tasks.find((item) => item.title === title);
  if (!task) {
    throw new Error(`Task "${title}" is missing from GET /api/tasks`);
  }

  ctx.response = await request.post('/api/tasks/complete', {
    data: { ids: [task.id, unknownId] },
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

Then('the task {string} is not completed', async ({ request, ctx }, title: string) => {
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const body = await response.json() as Array<{ title: string; completed: boolean }>;
  const task = body.find((item) => item.title === title);
  expect(task).toBeDefined();
  expect(task?.completed).toBe(false);
});
