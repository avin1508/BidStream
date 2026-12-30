import { createApp } from './app.js'
import { env } from './config/env.js'
import { connectMongo } from './config/mongo.js'

// Connect first, so the server never takes a request it cannot serve.
await connectMongo()

const app = createApp()

app.listen(env.PORT, (error) => {
  if (error) throw error
  console.log(`Server is running on port ${env.PORT}`)
})
