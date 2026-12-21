import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@task-summary-an-empty-list-has-no-summary' });

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

Then('the screen says {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toBeVisible();
});

Then('the screen shows no completion summary', async ({ page }) => {
  await expect(page.getByText(/^-?\d+ of -?\d+ tasks? completed$/)).toHaveCount(0);
});
