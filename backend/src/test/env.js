// Fake settings, so the tests never read the real .env.
Object.assign(process.env, {
  PORT: '4000',
  DB_USERNAME: 'test',
  DB_PASSWORD: 'test',
  DB_CLUSTER_URL: 'test',
  DB_NAME: 'test',
  JWT_SECRET: 'only-for-tests-only-for-tests-only',
})
