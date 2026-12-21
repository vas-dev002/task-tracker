import { test as base } from 'playwright-bdd';
import { createBdd } from 'playwright-bdd';

export const test = base.extend<{ ctx: Record<string, unknown> }>({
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
