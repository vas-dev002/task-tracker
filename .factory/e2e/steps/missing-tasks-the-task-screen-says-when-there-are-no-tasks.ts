import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@missing-tasks-the-task-screen-says-when-there-are-no-tasks' });

Given('the task list is empty', async ({ page }) => {
  await page.route('http://localhost:3000/api/tasks', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    });
  });
});

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

Then('the screen says {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text)).toBeVisible();
});
