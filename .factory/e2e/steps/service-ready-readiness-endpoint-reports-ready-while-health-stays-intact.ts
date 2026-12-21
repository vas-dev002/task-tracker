import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test, type Ctx } from './shared';

const { Given, When, Then } = createBdd(test, { tags: '@service-ready-readiness-endpoint-reports-ready-while-health-stays-intact' });

When('the client sends a {string} request to {string}', async ({ request, ctx }, method: string, path: string) => {
  const baseUrl = process.env.APP_BASE_URL_SMOKE;
  if (!baseUrl) {
    throw new Error('APP_BASE_URL_SMOKE is not set');
  }
  const response = await request.fetch(new URL(path, baseUrl).toString(), { method });
  const state = ctx as Ctx;
  state.responseStatus = response.status();
  state.responseBody = await response.text();
  state.responseHeaders = response.headers();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  const state = ctx as Ctx & { responseStatus?: number };
  expect(state.responseStatus).toBe(status);
});

Then('the response header {string} is exactly {string}', async ({ ctx }, name: string, value: string) => {
  const state = ctx as Ctx & { responseHeaders?: Record<string, string> };
  expect(state.responseHeaders?.[name.toLowerCase()]).toBe(value);
});

Then('the response body contains {string}', async ({ ctx }, text: string) => {
  const state = ctx as Ctx & { responseBody?: string };
  expect(state.responseBody).toContain(text);
});

Then('the response JSON includes:', async ({ ctx }, expectedJson: string) => {
  const state = ctx as Ctx & { responseBody?: string };
  const body = JSON.parse(state.responseBody ?? '');
  expect(body).toMatchObject(JSON.parse(expectedJson));
});
