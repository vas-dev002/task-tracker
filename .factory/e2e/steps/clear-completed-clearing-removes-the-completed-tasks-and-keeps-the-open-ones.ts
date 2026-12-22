import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, {
  tags: '@clear-completed-clearing-removes-the-completed-tasks-and-keeps-the-open-ones',
});

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

When('I clear the completed tasks', async ({ page }) => {
  await page.getByRole('button', { name: 'Clear completed' }).click();
});

Then('the task table shows {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).toContainText(title);
});

Then('the task table does not show {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).not.toContainText(title);
});
