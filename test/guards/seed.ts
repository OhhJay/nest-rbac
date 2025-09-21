import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

console.log('Connecting to DB:', process.env.DATABASE_URL);
export async function seedTestData() {
  // Clear tables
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

  return { adminRole, editorRole, permCreate, permEdit };
}
