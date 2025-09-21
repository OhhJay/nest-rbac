import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function removePerm(permName: string) {
  try {
    await prisma.permission.delete({
      where: { name: permName },
    });
    console.log(`Permission "${permName}" removed successfully.`);
  } catch (error) {
    console.error(`Error removing permission "${permName}":`, error.message);
  }
}