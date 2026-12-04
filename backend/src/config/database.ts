import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const sslConfig = process.env.DB_SSL === 'true' || process.env.DB_SSL === 'require'
  ? { rejectUnauthorized: false }
  : undefined;

const poolConfig: mysql.PoolOptions = process.env.DATABASE_URL
  ? {
      uri: process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      ssl: sslConfig,
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'luxora_db',
      waitForConnections: true,
      connectionLimit: 15,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      ssl: sslConfig,
    };

export const pool = mysql.createPool(poolConfig);

export async function testConnection(): Promise<void> {
  try {
    const connection = await pool.getConnection();
    console.log(`✓ Successfully connected to MySQL database: ${process.env.DB_NAME || 'luxora_db'}`);
    connection.release();
  } catch (error) {
    console.error('✗ MySQL Database connection failed:', error);
    throw error;
  }
}
