// PostgreSQL database client using Drizzle ORM
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import { DATABASE_URL, DATABASE_POOL_SIZE } from '../utils/constants';

// Create connection pool
const pool = new Pool({
  connectionString: DATABASE_URL,
  max: DATABASE_POOL_SIZE,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Handle pool errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client', err);
  process.exit(-1);
});

// Create Drizzle database instance
export const db = drizzle(pool, { schema });

/**
 * Check database connection health
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

/**
 * Get database connection pool stats
 */
export function getDatabaseStats() {
  return {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
  };
}

/**
 * Close all database connections
 */
export async function closeDatabaseConnections(): Promise<void> {
  await pool.end();
}

// Export pool for direct queries if needed
export { pool };
