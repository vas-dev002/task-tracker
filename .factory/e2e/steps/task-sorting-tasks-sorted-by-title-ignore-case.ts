import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';
import type { TaskFixture } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-sorting-tasks-sorted-by-title-ignore-case' });

When('I list the tasks sorted by {string}', async ({ request, ctx }, sort: string) => {
  ctx.response = await request.get(`/api/tasks?sort=${encodeURIComponent(sort)}`);
  ctx.responseStatus = ctx.response.status();
  ctx.responseBody = await ctx.response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the task {string} is listed before {string}', async ({ ctx }, firstTitle: string, secondTitle: string) => {
  const tasks = ctx.responseBody as TaskFixture[];
  const firstIndex = tasks.findIndex((task) => task.title === firstTitle);
  const secondIndex = tasks.findIndex((task) => task.title === secondTitle);
  expect(firstIndex).toBeGreaterThanOrEqual(0);
  expect(secondIndex).toBeGreaterThanOrEqual(0);
  expect(firstIndex).toBeLessThan(secondIndex);
});
