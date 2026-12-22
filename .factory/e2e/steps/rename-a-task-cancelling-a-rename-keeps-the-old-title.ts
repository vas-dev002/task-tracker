import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@rename-a-task-cancelling-a-rename-keeps-the-old-title' });

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

When('I start renaming the task {string} to {string} and cancel', async ({ page, ctx }, oldTitle: string, newTitle: string) => {
  const patches: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'PATCH' && /\/api\/tasks\/\d+$/.test(request.url())) {
      patches.push(request.url());
    }
  });

  const row = page.getByRole('row').filter({ hasText: oldTitle });
  await row.getByRole('button', { name: 'Edit' }).click();
  const dialog = page.getByRole('dialog', { name: 'Edit Task' });
  await dialog.getByLabel('Task Title').fill(newTitle);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();

  // Cancel must not save anything: give a leaky update time to reach the stub,
  // then check that no PATCH went out and the stored title is untouched, so the
  // Then steps that read the table are not vacuously true.
  await page.waitForTimeout(300);
  expect(patches).toEqual([]);
  expect(ctx.tasks.map((task) => task.title)).toEqual([oldTitle]);
});

Then('the task table shows {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).toContainText(title);
});

Then('the task table does not show {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).not.toContainText(title);
});
