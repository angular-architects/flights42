import { join } from 'node:path';

import { MastraEvalsReporter } from '@mastra/evals/vitest/reporter';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const root = import.meta.dirname;

export default defineConfig({
  resolve: {
    alias: {
      '@flights42/feature-flags': join(
        root,
        '../feature-flags/feature-flags.ts',
      ),
      '@flights42/a2ui-catalog': join(root, '../a2ui-catalog'),
    },
  },
  test: {
    include: ['ai-server/src/**/*.eval.ts'],
    env: loadEnv('', process.cwd(), ''),
    testTimeout: 120_000,
    reporters: ['default', new MastraEvalsReporter()],
  },
});
