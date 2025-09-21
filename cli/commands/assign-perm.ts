import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function assignPerm(roleName: string, permName: string) {
  try {
    // First check if role exists
    const role = await prisma.role.findUnique({
      where: { name: roleName },
    });

    if (!role) {
      console.error(`Role "${roleName}" not found.`);
      return;
    }

    // Check if permission exists
    const permission = await prisma.permission.findUnique({
      where: { name: permName },
    });

    if (!permission) {
      console.error(`Permission "${permName}" not found.`);
      return;
    }

    // Create the role-permission assignment using the join table
    await prisma.permissionToRole.upsert({
      where: {
        permissionId_roleId: {
          permissionId: permission.id,
          roleId: role.id,
        },
      },
      update: {},
      create: {
        permissionId: permission.id,
        roleId: role.id,
      },
    });

    console.log(`Permission "${permName}" assigned to role "${roleName}".`);
  } catch (error) {
    console.error(`Error assigning permission:`, error.message);
  }
}