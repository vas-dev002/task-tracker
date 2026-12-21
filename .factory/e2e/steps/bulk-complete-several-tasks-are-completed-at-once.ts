import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@bulk-complete-several-tasks-are-completed-at-once' });

When('I complete the tasks {string} and {string} together', async ({ request, ctx }, firstTitle: string, secondTitle: string) => {
  const listResponse = await request.get('/api/tasks');
  const tasks = await listResponse.json() as Array<{ id: string | number; title: string }>;
  const ids = [firstTitle, secondTitle].map((title) => {
    const task = tasks.find((item) => item.title === title);
    if (!task) throw new Error(`Task not found: ${title}`);
    return String(task.id);
  });

  const response = await request.post('/api/tasks/complete', {
    data: { ids },
  });
  ctx.response = response;
  ctx.responseStatus = response.status();
  ctx.responseBody = await response.json();
  ctx.responseText = JSON.stringify(ctx.responseBody);
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the task {string} is completed', async ({ request, ctx }, title: string) => {
  expect(ctx.responseStatus).toBe(200);
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const tasks = await response.json() as Array<{ title: string; completed: boolean }>;
  const task = tasks.find((item) => item.title === title);
  expect(task).toBeDefined();
  expect(task?.completed).toBe(true);
});
