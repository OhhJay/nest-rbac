import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function listPerms() {
  try {
    const permissions = await prisma.permission.findMany();

    console.log('Permissions:');
    for (const perm of permissions) {
      console.log(`- ${perm.name}`);
      
      // Get roles for this permission
      const permRoles = await prisma.permissionToRole.findMany({
        where: { permissionId: perm.id }
      });
      
      if (permRoles.length > 0) {
        console.log('  Roles:');
        for (const pr of permRoles) {
          const role = await prisma.role.findUnique({
            where: { id: pr.roleId }
          });
          if (role) {
            console.log(`    - ${role.name}`);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error listing permissions:', error.message);
  }
}