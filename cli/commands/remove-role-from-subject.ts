import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function removeRoleFromSubject(roleName: string, subjectId: string, subjectType: string = 'user') {
  try {
    // First check if role exists
    const role = await prisma.role.findUnique({
      where: { name: roleName },
    });

    if (!role) {
      console.error(`Role "${roleName}" not found.`);
      return;
    }

    // Remove the subject-role assignment
    await prisma.subjectRole.delete({
      where: {
        subjectId_subjectType_roleId: {
          subjectId: subjectId,
          subjectType: subjectType,
          roleId: role.id,
        },
      },
    });

    console.log(`Role "${roleName}" removed from ${subjectType}:${subjectId}.`);
  } catch (error) {
    console.error(`Error removing role from subject:`, error.message);
  }
}