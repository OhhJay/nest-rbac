import * as fs from 'fs';
import * as path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function copySchema() {
  const src = path.resolve(__dirname, '../../prisma/schema.prisma');
  const dest = path.resolve(process.cwd(), 'prisma', 'rbac_models.prisma');

  if (!fs.existsSync(path.dirname(dest))) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
  }

  if (fs.existsSync(dest)) {
    console.log('RBAC schema already exists, skipping copy.');
    return;
  }

  fs.copyFileSync(src, dest);
  console.log(`RBAC schema copied to ${dest}`);
}