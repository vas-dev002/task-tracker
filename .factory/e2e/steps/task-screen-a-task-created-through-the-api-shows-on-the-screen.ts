import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@task-screen-a-task-created-through-the-api-shows-on-the-screen' });

When('I open the task screen', async ({ page }) => {
  await page.goto('/');
});

Then('the task table shows {string}', async ({ page }, title: string) => {
  await expect(page.getByRole('table')).toContainText(title);
});
