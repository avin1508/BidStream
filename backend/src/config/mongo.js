import mongoose from 'mongoose'
import { env } from './env.js'

export async function connectMongo() {
  // A password can hold characters like @ or /, which would break the URL.
  const username = encodeURIComponent(env.DB_USERNAME)
  const password = encodeURIComponent(env.DB_PASSWORD)
  const url = `mongodb+srv://${username}:${password}@${env.DB_CLUSTER_URL}/${env.DB_NAME}`

  await mongoose.connect(url, { serverSelectionTimeoutMS: 5000 })
  console.log('MongoDB connected')
}
