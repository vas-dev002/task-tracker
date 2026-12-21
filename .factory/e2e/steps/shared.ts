import { test as base } from 'playwright-bdd';
import { createBdd } from 'playwright-bdd';
import type { APIResponse } from '@playwright/test';

export type Ctx = Record<string, unknown> & {
  taskId?: string;
  responseStatus?: number;
  responseBody?: unknown;
  response?: APIResponse;
  responseText?: string;
};

export const test = base.extend<{ ctx: Ctx }>({
  ctx: async ({}, use) => {
    await use({});
  },
});

const { Given } = createBdd(test);

Given('a task {string} was created through the API', async ({ request }, title: string) => {
  const response = await request.post('/api/tasks', {
    data: { title },
  });
  if (!response.ok()) {
    throw new Error(`POST /api/tasks failed: ${response.status()}`);
  }
});

Given('I created a task {string}', async ({ request }, title: string) => {
  const response = await request.post('/api/tasks', {
    data: { title },
  });
  if (!response.ok()) {
    throw new Error(`POST /api/tasks failed: ${response.status()}`);
  }
});

Given('I created a task {string} due on {string}', async ({ request }, title: string, dueDate: string) => {
  const response = await request.post('/api/tasks', {
    data: { title, dueDate },
  });
  if (!response.ok()) {
    throw new Error(`POST /api/tasks failed: ${response.status()}`);
  }
});
