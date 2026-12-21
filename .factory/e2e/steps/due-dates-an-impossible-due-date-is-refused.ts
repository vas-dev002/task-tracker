import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@due-dates-an-impossible-due-date-is-refused' });

When(
  'I create a task {string} due on {string}',
  async ({ request, ctx }, title: string, dueDate: string) => {
    ctx.response = await request.post('/api/tasks', {
      data: { title, dueDate },
    });
    ctx.responseStatus = ctx.response.status();
    ctx.responseBody = await ctx.response.json();
  },
);

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the response body is the JSON:', async ({ ctx }, body: string) => {
  expect(ctx.responseBody).toEqual(JSON.parse(body));
});

Then('no task {string} is listed', async ({ request }, title: string) => {
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const tasks = await response.json();
  expect(tasks).not.toContainEqual(expect.objectContaining({ title }));
});
