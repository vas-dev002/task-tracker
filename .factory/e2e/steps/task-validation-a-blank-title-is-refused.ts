import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, {
  tags: '@task-validation-a-blank-title-is-refused',
});

When(
  'I create a task titled {string}',
  async ({ request, ctx }, title: string) => {
    const response = await request.post('/api/tasks', {
      data: { title },
    });

    ctx.responseStatus = response.status();
    ctx.responseBody = await response.json();
  }
);

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then(
  'the response body is the JSON:',
  async ({ ctx }, expectedJson: string) => {
    expect(ctx.responseBody).toEqual(JSON.parse(expectedJson));
  }
);
