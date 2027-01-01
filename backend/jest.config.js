export default {
  testEnvironment: 'node',
  // The code is already ES modules, so there is nothing to transform.
  transform: {},
  globalSetup: './src/test/globalSetup.js',
  globalTeardown: './src/test/globalTeardown.js',
  setupFiles: ['./src/test/env.js'],
  setupFilesAfterEnv: ['./src/test/setup.js'],
}
