import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, {
  tags: '@task-validation-a-title-over-the-length-limit-is-refused',
});

/** A short unique prefix padded with x to exactly `length` characters. */
const uniqueTitleOfLength = (length: number): string => {
  const prefix = `limit-${length}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}-`;
  return prefix.padEnd(length, 'x');
};

When(
  'I create a task with a title of {int} characters',
  async ({ request, ctx }, length: number) => {
    const title = uniqueTitleOfLength(length);
    ctx.createdTitle = title;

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
