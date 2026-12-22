import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@rename-a-task-a-blank-title-is-refused' });

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

When('I rename the task {string} to {string}', async ({ page }, oldTitle: string, newTitle: string) => {
  const row = page.getByRole('row').filter({ hasText: oldTitle });
  await row.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Task Title').fill(newTitle);
  await page.getByRole('button', { name: 'Save' }).click();
});

Then('the screen says {string}', async ({ page }, message: string) => {
  await expect(page.getByRole('dialog', { name: 'Edit Task' })).toContainText(message);
});

Then('the task table shows {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).toContainText(title);
});
