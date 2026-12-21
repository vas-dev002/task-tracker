// The locked config (ADR 0027): vendored by the Factory into .factory/e2e/,
// never generated or edited. bddgen runs from .factory/e2e/, so the paths below
// are relative to it: features in .factory/features, steps in
// .factory/e2e/steps. The app is started by .factory/runtime.yml, not webServer.
import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  featuresRoot: '../features',
  features: '../features/*.feature',
  steps: 'steps/*.ts',
  outputDir: '.features-gen',
});

export default defineConfig({
  testDir,
  forbidOnly: true,
  use: {
    baseURL: process.env.APP_BASE_URL ?? 'http://localhost:3000',
  },
});
