import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

const startTime = Date.now();

const PROBE_TIMEOUT_MS = 2000;

async function databaseState(): Promise<'up' | 'down'> {
  const timeout = new Promise<'down'>((resolve) => {
    setTimeout(() => resolve('down'), PROBE_TIMEOUT_MS).unref();
  });
  const probe = (async (): Promise<'up' | 'down'> => {
    try {
      await pool().query('SELECT 1');
      return 'up';
    } catch {
      return 'down';
    }
  })();
  return Promise.race([probe, timeout]);
}

/**
 * Always 200, and within the probe's time, while the process runs: a database
 * that is briefly unreachable must not get the application restarted. The
 * pooler holds a query while the database is away, hence the short race.
 */
export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: 'ok',
    database: await databaseState(),
    appName: process.env.APP_NAME ?? 'Flui Demo Next.js + PostgreSQL',
    version: process.env.APP_VERSION ?? '1.0.0',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    timestamp: new Date().toISOString(),
  });
}
