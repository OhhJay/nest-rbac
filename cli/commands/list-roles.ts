import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function listRoles() {
  try {
    const roles = await prisma.role.findMany();

    console.log('Roles:');
    for (const role of roles) {
      console.log(`- ${role.name}`);
      
      // Get permissions for this role
      const rolePermissions = await prisma.permissionToRole.findMany({
        where: { roleId: role.id }
      });
      
      if (rolePermissions.length > 0) {
        console.log('  Permissions:');
        for (const rp of rolePermissions) {
          const permission = await prisma.permission.findUnique({
            where: { id: rp.permissionId }
          });
          if (permission) {
            console.log(`    - ${permission.name}`);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error listing roles:', error.message);
  }
}