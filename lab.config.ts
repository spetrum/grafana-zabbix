import config from './playwright.config';
import path from 'node:path';
export default {
  ...config,
  use: { ...config.use, video: 'off', provisioningRootDir: path.resolve('tests/flex') },
  testDir: './tests/flex',
  testMatch: /flexlab.spec.ts/,
};
