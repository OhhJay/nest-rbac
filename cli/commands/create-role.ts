import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function createRole(roleName: string, description?: string) {
  try {
    const role = await prisma.role.create({
      data: {
        name: roleName,
        description: description,
      },
    });

    console.log(`Role "${roleName}" created successfully with ID: ${role.id}`);
  } catch (error) {
    if (error.code === 'P2002') {
      console.error(`Role "${roleName}" already exists.`);
    } else {
      console.error(`Error creating role:`, error.message);
    }
  }
}