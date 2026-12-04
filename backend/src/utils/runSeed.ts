import { execSync } from 'child_process';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || '3306';
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'luxora_db';

export function runSeed() {
  console.log('--- LUXORA Database Seeder ---');
  const dbDir = path.resolve(__dirname, '../../../database');
  const files = [
    'schema.sql',
    'views.sql',
    'triggers.sql',
    'procedures.sql',
    'seed.sql',
  ];

  const passFlag = dbPassword ? `-p"${dbPassword}"` : '';
  const mysqlBin = '/Users/namo/mysql/bin/mysql';

  for (const file of files) {
    const filePath = path.join(dbDir, file);
    console.log(`Executing ${file}...`);
    const cmd = `${mysqlBin} -h ${dbHost} -P ${dbPort} -u ${dbUser} ${passFlag} < "${filePath}"`;
    try {
      execSync(cmd, { stdio: 'inherit' });
      console.log(`✓ Applied ${file}`);
    } catch (err) {
      console.error(`Failed to apply ${file}:`, err);
      process.exit(1);
    }
  }

  console.log('✓ All LUXORA database scripts executed and database seeded successfully!');
}

if (require.main === module || process.argv[1]?.includes('runSeed')) {
  runSeed();
}
