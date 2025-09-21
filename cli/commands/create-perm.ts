import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function createPerm(permName: string, description?: string) {
  try {
    const permission = await prisma.permission.create({
      data: {
        name: permName,
        description: description,
      },
    });

    console.log(`Permission "${permName}" created successfully with ID: ${permission.id}`);
  } catch (error) {
    if (error.code === 'P2002') {
      console.error(`Permission "${permName}" already exists.`);
    } else {
      console.error(`Error creating permission:`, error.message);
    }
  }
}