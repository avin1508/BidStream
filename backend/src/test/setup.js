import mongoose from 'mongoose'

beforeAll(async () => {
  // Test files run at the same time, so each worker gets its own database.
  const dbName = `test-${process.env.JEST_WORKER_ID}`
  await mongoose.connect(process.env.TEST_MONGO_URL, { dbName })
  // Wait for the unique indexes. Without them, duplicates would be saved.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()))
})

// Every test starts with empty collections.
afterEach(async () => {
  await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany()))
})

afterAll(() => mongoose.disconnect())
