import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@task-summary-more-than-ten-tasks-show-on-one-page' });

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

Then('the task table shows {string}', async ({ page }, text: string) => {
  await expect(page.getByRole('table').getByText(text, { exact: true })).toBeVisible();
});

Then('the screen says {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toBeVisible();
});
