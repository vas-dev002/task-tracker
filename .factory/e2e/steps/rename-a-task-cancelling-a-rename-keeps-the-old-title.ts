import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@rename-a-task-cancelling-a-rename-keeps-the-old-title' });

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

When('I start renaming the task {string} to {string} and cancel', async ({ page }, oldTitle: string, newTitle: string) => {
  const row = page.getByRole('row').filter({ hasText: oldTitle });
  await row.getByRole('button', { name: 'Edit' }).click();
  const dialog = page.getByRole('dialog', { name: 'Edit Task' });
  await dialog.getByLabel('Task Title').fill(newTitle);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();
});

Then('the task table shows {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).toContainText(title);
});

Then('the task table does not show {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).not.toContainText(title);
});
