import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_CLUSTER_URL: z.string().min(1),
  DB_NAME: z.string().min(1),
  JWT_SECRET: z.string().min(32),
})


const result = envSchema.safeParse(process.env)

if (!result.success) {
  // Print only the names. A value could be a secret.
  const names = result.error.issues.map((issue) => issue.path.join('.'))
  console.error(`Missing or wrong in .env: ${names.join(', ')}`)
  process.exit(1)
}

export const env = result.data
