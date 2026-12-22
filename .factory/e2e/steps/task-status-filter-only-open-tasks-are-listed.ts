import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-status-filter-only-open-tasks-are-listed' });

When('I list the open tasks', async ({ request, ctx }) => {
  ctx.response = await request.get('/api/tasks?status=open');
});

Then('the list contains a task {string}', async ({ ctx }, title: string) => {
  const body = await ctx.response?.json();
  await expect(body).toEqual(expect.arrayContaining([expect.objectContaining({ title })]));
});

Then('the list does not contain a task {string}', async ({ ctx }, title: string) => {
  const body = await ctx.response?.json();
  await expect(body).not.toEqual(expect.arrayContaining([expect.objectContaining({ title })]));
});

Then('no listed task is completed', async ({ ctx }) => {
  const body = await ctx.response?.json();
  await expect(body).toEqual(expect.arrayContaining([expect.anything()]));
  await expect(Array.isArray(body) ? body.every((task) => task.completed === false) : false).toBe(true);
});
