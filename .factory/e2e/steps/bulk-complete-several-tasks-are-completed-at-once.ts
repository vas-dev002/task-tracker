import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@bulk-complete-several-tasks-are-completed-at-once' });

When('I complete the tasks {string} and {string} together', async ({ request, ctx }, firstTitle: string, secondTitle: string) => {
  const ids = [firstTitle, secondTitle].map((title) => {
    const task = ctx.createdTasks.find((item) => item.title === title);
    if (!task) {
      throw new Error(`Task "${title}" was not created`);
    }
    return task.id;
  });

  ctx.response = await request.post('/api/tasks/complete', {
    data: { ids },
  });
  ctx.responseStatus = ctx.response.status();
  ctx.responseBody = await ctx.response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the task {string} is completed', async ({ request, ctx }, title: string) => {
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const body = await response.json() as Array<{ title: string; completed: boolean }>;
  const task = body.find((item) => item.title === title);
  expect(task).toBeDefined();
  expect(task?.completed).toBe(true);
});
