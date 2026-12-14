import 'server-only'
import { MongoClient, type Db } from 'mongodb'

/**
 * MongoDB connection, shared across invocations. Uses the same MongoDB server as the
 * Elora project with its own database (MONGODB_DB, default "morafy").
 */
const uri = process.env.MONGODB_URI || process.env.MONGO_URI

declare global {
  // eslint-disable-next-line no-var
  var __morafyMongo: Promise<MongoClient> | undefined
}

export function dbConfigured() {
  return Boolean(uri)
}

export async function getDb(): Promise<Db> {
  if (!uri) throw new Error('MONGODB_URI is not set.')
  if (!global.__morafyMongo) {
    const connecting = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000 }).connect()
    // Hard limit, so a page never hangs waiting for an unreachable database.
    const limit = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('MongoDB did not respond within 10 seconds.')), 10_000))
    global.__morafyMongo = Promise.race([connecting, limit])
      .catch((err) => {
        // Don't keep a failed connection: the next request tries again.
        global.__morafyMongo = undefined
        throw err
      })
  }
  const client = await global.__morafyMongo
  return client.db(process.env.MONGODB_DB || 'morafy')
}
