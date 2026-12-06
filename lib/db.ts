import { Pool, type PoolClient } from 'pg';

const holder = globalThis as unknown as { fluiPool?: Pool; fluiSchema?: Promise<void> };

export function pool(): Pool {
  if (!holder.fluiPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set');
    }
    holder.fluiPool = new Pool({
      connectionString,
      max: Number(process.env.DATABASE_POOL_SIZE ?? 5),
      connectionTimeoutMillis: 5000,
      query_timeout: 10000,
    });
  }
  return holder.fluiPool;
}

/**
 * Creates the table and its first rows once per process. It runs in a single
 * transaction under a transaction-scoped lock, because Flui puts a connection
 * pooler in transaction mode in front of the database: session locks and
 * session settings would not survive from one statement to the next.
 */
async function createSchema(client: PoolClient): Promise<void> {
  await client.query('BEGIN');
  try {
    await client.query("SELECT pg_advisory_xact_lock(hashtext('flui-template-items'))");
    await client.query(`
      CREATE TABLE IF NOT EXISTS items (
        id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name        text        NOT NULL,
        description text        NOT NULL,
        created_at  timestamptz NOT NULL DEFAULT now()
      )`);
    await client.query(`
      INSERT INTO items (name, description)
      SELECT * FROM (VALUES
        ('Try the API', 'Visit /docs to explore the OpenAPI documentation.'),
        ('Welcome to Flui', 'This item lives in PostgreSQL: it is still here after a restart or a redeploy.')
      ) AS seed(name, description)
      WHERE NOT EXISTS (SELECT 1 FROM items)`);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

export async function ready(): Promise<Pool> {
  const db = pool();
  if (!holder.fluiSchema) {
    holder.fluiSchema = db.connect().then(async (client) => {
      try {
        await createSchema(client);
      } finally {
        client.release();
      }
    });
    holder.fluiSchema.catch(() => {
      holder.fluiSchema = undefined;
    });
  }
  await holder.fluiSchema;
  return db;
}
