import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, {
  tags: '@clear-completed-clearing-when-every-task-is-completed-empties-the-list',
});

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

When('I clear the completed tasks', async ({ page }) => {
  await page.getByRole('button', { name: 'Clear completed' }).click();
});

Then('the screen says {string}', async ({ page }, message: string) => {
  await expect(page.getByText(message)).toBeVisible();
});
