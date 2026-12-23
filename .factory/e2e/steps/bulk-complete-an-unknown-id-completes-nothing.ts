import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@bulk-complete-an-unknown-id-completes-nothing' });

When('I complete the task {string} together with the unknown id {string}', async ({ request, ctx }, title: string, unknownId: string) => {
  ctx.taskTitle = title;
  const listed = await request.get('/api/tasks');
  if (!listed.ok()) {
    throw new Error(`GET /api/tasks failed: ${listed.status()}`);
  }
  const tasks = (await listed.json()) as Array<{ id: string; title: string }>;
  const task = tasks.find((item) => item.title === title);
  if (!task) {
    throw new Error(`Task not found: ${title}`);
  }
  ctx.response = await request.post('/api/tasks/complete', { data: { ids: [task.id, unknownId] } });
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, body: string) => {
  expect(await ctx.response?.json()).toEqual(JSON.parse(body));
});

Then('the task {string} is not completed', async ({ request }, title: string) => {
  const listed = await request.get('/api/tasks');
  expect(listed.status()).toBe(200);
  const tasks = (await listed.json()) as Array<{ title: string; completed: boolean }>;
  const task = tasks.find((item) => item.title === title);
  expect(task).toBeDefined();
  expect(task?.completed).toBe(false);
});
