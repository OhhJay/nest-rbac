import * as dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config({ path: '.env.test' });

const prisma = new PrismaClient();

export const seedTestDatabase = async () => {
  console.log('Seeding test database...');

  // Clear existing data
  await prisma.subjectPermission.deleteMany({});
  await prisma.subjectRole.deleteMany({});
  await prisma.permissionToRole.deleteMany({});
  await prisma.permission.deleteMany({});
  await prisma.role.deleteMany({});

  // Create roles
  const adminRole = await prisma.role.create({ data: { name: 'admin' } });
  const editorRole = await prisma.role.create({ data: { name: 'editor' } });

  // Create permissions
  const permCreate = await prisma.permission.create({ data: { name: 'post.create' } });
  const permEdit = await prisma.permission.create({ data: { name: 'post.edit' } });

  // Assign permissions to roles
  await prisma.permissionToRole.createMany({
    data: [
      { roleId: adminRole.id, permissionId: permCreate.id },
      { roleId: adminRole.id, permissionId: permEdit.id },
      { roleId: editorRole.id, permissionId: permEdit.id },
    ],
  });

  console.log('Test database seeded.');
};

// Seed DB before any test runs
beforeAll(async () => {
  await seedTestDatabase();
});

// Disconnect Prisma after tests
afterAll(async () => {
  await prisma.$disconnect();
});
