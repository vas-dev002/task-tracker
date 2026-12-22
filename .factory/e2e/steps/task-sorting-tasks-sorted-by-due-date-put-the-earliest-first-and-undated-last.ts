import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-sorting-tasks-sorted-by-due-date-put-the-earliest-first-and-undated-last' });

type ListedTask = { title: string };

When('I list the tasks sorted by {string}', async ({ request, ctx }, sort: string) => {
  const response = await request.get(`/api/tasks?sort=${encodeURIComponent(sort)}`);
  ctx.responseStatus = response.status();
  ctx.response = response;
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the task {string} is listed before {string}', async ({ ctx }, firstTitle: string, secondTitle: string) => {
  const tasks = (await ctx.response!.json()) as ListedTask[];
  const firstIndex = tasks.findIndex((task) => task.title === firstTitle);
  const secondIndex = tasks.findIndex((task) => task.title === secondTitle);
  expect(firstIndex).toBeGreaterThanOrEqual(0);
  expect(secondIndex).toBeGreaterThanOrEqual(0);
  expect(firstIndex).toBeLessThan(secondIndex);
});
