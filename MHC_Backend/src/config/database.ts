import { Pool } from 'pg';
import sql from 'mssql';
import dotenv from 'dotenv';
dotenv.config();

// =============================================================================
// PostgreSQL Pool (EMR / Healthplug)
// =============================================================================
export const emrPool = new Pool({
  host: process.env.EMR_HOST,
  port: parseInt(process.env.EMR_PORT || '5432'),
  database: process.env.EMR_DB,
  user: process.env.EMR_USER,
  password: process.env.EMR_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl: false
});

emrPool.on('error', (err) => {
  console.error('Unexpected error on idle EMR client', err);
});

export async function queryEMR(text: string, params?: any[]) {
  const client = await emrPool.connect();
  try {
    const result = await client.query(text, params);
    return result.rows;
  } finally {
    client.release();
  }
}

// =============================================================================
// MSSQL Pool (MHC HIS / Consultation Billing)
// =============================================================================
const mssqlConfig: sql.config = {
  server: process.env.HIS_HOST || 'localhost',
  port: parseInt(process.env.HIS_PORT || '1433'),
  database: process.env.HIS_DB || '',
  user: process.env.HIS_USER || '',
  password: process.env.HIS_PASSWORD || '',
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  pool: {
    max: 20,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let mssqlPool: sql.ConnectionPool | null = null;

async function getMssqlPool(): Promise<sql.ConnectionPool> {
  if (!mssqlPool) {
    mssqlPool = await new sql.ConnectionPool(mssqlConfig).connect();
    mssqlPool.on('error', (err) => {
      console.error('Unexpected error on idle MSSQL client', err);
      mssqlPool = null;
    });
  }
  return mssqlPool;
}

export async function queryHIS(text: string, params?: Record<string, any>) {
  const pool = await getMssqlPool();
  const request = pool.request();
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      request.input(key, value);
    }
  }
  const result = await request.query(text);
  return result.recordset;
}
