/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  globalSetup: './testing/globalSetup.js',
  globalTeardown: './testing/globalTeardown.js',
  setupFiles: ['./testing/setupEnv.js'],
  testTimeout: 30000,
};
