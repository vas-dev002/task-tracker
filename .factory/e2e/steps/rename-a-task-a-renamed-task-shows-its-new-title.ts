import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@rename-a-task-a-renamed-task-shows-its-new-title' });

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

When('I rename the task {string} to {string}', async ({ page }, oldTitle: string, newTitle: string) => {
  const row = page.getByRole('row').filter({ hasText: oldTitle });
  await row.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Task Title').fill(newTitle);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('dialog', { name: 'Edit Task' })).toBeHidden();
});

Then('the task table shows {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).toContainText(title);
});

Then('the task table does not show {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).not.toContainText(title);
});
