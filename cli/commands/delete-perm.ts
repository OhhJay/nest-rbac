import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function deletePerm(permName: string) {
  try {
    await prisma.permission.delete({
      where: { name: permName },
    });

    console.log(`Permission "${permName}" deleted successfully.`);
  } catch (error) {
    if (error.code === 'P2025') {
      console.error(`Permission "${permName}" not found.`);
    } else {
      console.error(`Error deleting permission:`, error.message);
    }
  }
}