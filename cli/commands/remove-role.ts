import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function removeRole(roleName: string) {
  try {
    await prisma.role.delete({
      where: { name: roleName },
    });
    console.log(`Role "${roleName}" removed successfully.`);
  } catch (error) {
    console.error(`Error removing role "${roleName}":`, error.message);
  }
}