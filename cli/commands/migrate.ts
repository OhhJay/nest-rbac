import { execSync } from 'child_process';

export function runMigrate() {
  console.log('Running Prisma migrate...');
  execSync('npx prisma migrate dev --name add_rbac_tables', { stdio: 'inherit' });
  console.log('Migration complete.');
}