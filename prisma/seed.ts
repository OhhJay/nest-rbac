import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const postModule = await prisma.module.upsert({
    where: { name: 'Post' },
    update: {},
    create: { name: 'Post' },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin', description: 'Administrator role' },
  });

  const editorRole = await prisma.role.upsert({
    where: { name: 'editor' },
    update: {},
    create: { name: 'editor', description: 'Editor role' },
  });

  const perms = ['post.create', 'post.edit', 'post.delete'];

  for (const name of perms) {
    await prisma.permission.upsert({
      where: { name },
      update: {},
      create: { name, module_id: postModule.id },
    });
  }

  // Assign permissions to roles
  const allPerms = await prisma.permission.findMany({ where: { module_id: postModule.id } });

  // Admin gets all
  for (const perm of allPerms) {
    await prisma.permissionToRole.upsert({
      where: { permissionId_roleId: { permissionId: perm.id, roleId: adminRole.id } },
      update: {},
      create: { permissionId: perm.id, roleId: adminRole.id },
    });
  }

  // Editor gets only create and edit
  const editorPerms = allPerms.filter(p => p.name !== 'post.delete');
  for (const perm of editorPerms) {
    await prisma.permissionToRole.upsert({
      where: { permissionId_roleId: { permissionId: perm.id, roleId: editorRole.id } },
      update: {},
      create: { permissionId: perm.id, roleId: editorRole.id },
    });
  }

  console.log('Seeding finished.');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
