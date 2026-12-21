import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, {
  tags: '@due-dates-an-impossible-due-date-is-refused',
});

When(
  'I create a task {string} due on {string}',
  async ({ request, ctx }, title: string, dueDate: string) => {
    const response = await request.post('/api/tasks', {
      data: { title, dueDate },
    });

    ctx.responseStatus = response.status();
    ctx.responseBody = await response.json();
  }
);

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, expectedJson: string) => {
  expect(ctx.responseBody).toEqual(JSON.parse(expectedJson));
});

Then('no task {string} is listed', async ({ request }, title: string) => {
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const tasks = (await response.json()) as Array<{ title?: unknown }>;
  expect(tasks.filter((task) => task.title === title)).toHaveLength(0);
});
