import { MongoMemoryReplSet } from 'mongodb-memory-server'

// Runs once before all test files. A replica set, because transactions need one.
export default async function globalSetup() {
  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } })
  globalThis.testMongo = mongo
  process.env.TEST_MONGO_URL = mongo.getUri()
}
