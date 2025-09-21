import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seed() {
  console.log('Seeding default roles and permissions...');
  const roles = ['admin', 'editor', 'viewer'];
  const permissions = ['post.create', 'post.edit', 'post.delete', 'post.view'];

  for (const name of roles) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  for (const name of permissions) {
    await prisma.permission.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log('Seeding complete.');
}