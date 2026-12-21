import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@task-summary-the-summary-counts-the-completed-tasks' });

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

Then('the screen says {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toBeVisible();
});
