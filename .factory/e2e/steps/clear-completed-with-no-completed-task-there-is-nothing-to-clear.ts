import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { Given, When, Then } = createBdd(test, {
  tags: '@clear-completed-with-no-completed-task-there-is-nothing-to-clear',
});

When('I visit the task screen', async ({ page }) => {
  await page.goto('/');
});

Then('I cannot clear the completed tasks', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Clear completed' })).toBeDisabled();
});
