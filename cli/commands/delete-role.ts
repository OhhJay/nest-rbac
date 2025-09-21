import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function deleteRole(roleName: string) {
  try {
    await prisma.role.delete({
      where: { name: roleName },
    });

    console.log(`Role "${roleName}" deleted successfully.`);
  } catch (error) {
    if (error.code === 'P2025') {
      console.error(`Role "${roleName}" not found.`);
    } else {
      console.error(`Error deleting role:`, error.message);
    }
  }
}