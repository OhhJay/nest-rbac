import { RoleService } from '../../src/services/role/role.service';
import { createApp } from '../cli-adapter';

export async function assignRole(roleName: string, subjectId: string, subjectType: string = 'user') {
  let app = null;
  try {
    // Create the NestJS application context
    app = await createApp();
    
    // Get the RoleService
    const roleService = app.get(RoleService);
    
    // Find the role by name
    const role = await roleService.findByName(roleName);
    if (!role) {
      console.error(`Role "${roleName}" not found.`);
      return;
    }
    
    // Assign the role to the subject
    await roleService.assignToSubject(subjectId, subjectType, role.id);
    
    console.log(`Role "${roleName}" assigned to ${subjectType}:${subjectId}.`);
  } catch (error) {
    console.error(`Error assigning role:`, error.message);
  } finally {
    if (app) {
      await app.close();
    }
  }
}