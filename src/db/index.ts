import { drizzle, MySql2Database } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';

declare global {
  // eslint-disable-next-line no-var
  var _mysqlPool: mysql.Pool | undefined;
  // eslint-disable-next-line no-var
  var _drizzleDb: MySql2Database<typeof schema> | undefined;
}

const DATABASE_URL = process.env.DATABASE_URL || 'mysql://root@localhost:3306/wondersgirl';

function createPool(): mysql.Pool {
  return mysql.createPool({
    uri: DATABASE_URL,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 5000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
  });
}

export const pool = globalThis._mysqlPool ?? createPool();
if (process.env.NODE_ENV !== 'production') {
  globalThis._mysqlPool = pool;
}

export const db: MySql2Database<typeof schema> =
  globalThis._drizzleDb ?? drizzle(pool, { schema, mode: 'default' });

if (process.env.NODE_ENV !== 'production') {
  globalThis._drizzleDb = db;
}

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    return true;
  } catch (err) {
    console.warn('MySQL connection unavailable, operating in fallback/demo mode:', (err as Error).message);
    return false;
  }
}

export * from './schema';
