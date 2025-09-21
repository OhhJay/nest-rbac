#!/usr/bin/env node
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';
import { copySchema } from './commands/copy-schema';
import { runMigrate } from './commands/migrate';
import { seed } from './commands/seed';
import { removeRole } from './commands/remove-role';
import { assignPerm } from './commands/assign-perm';
import { removePerm } from './commands/remove-perm';
import { listRoles } from './commands/list-roles';
import { listPerms } from './commands/list-perms';
import { assignRole } from './commands/assign-role';
import { removeRoleFromSubject } from './commands/remove-role-from-subject';
import { createRole } from './commands/create-role';
import { createPerm } from './commands/create-perm';
import { deleteRole } from './commands/delete-role';
import { deletePerm } from './commands/delete-perm';

const prisma = new PrismaClient();

async function main() {
  const command = process.argv[2];
  const arg1 = process.argv[3];
  const arg2 = process.argv[4];
  const arg3 = process.argv[5];

  switch (command) {
    case 'copy-schema':
      await copySchema();
      break;
    case 'migrate':
      runMigrate();
      break;
    case 'seed':
      await seed();
      break;
    case 'setup':
      await copySchema();
      runMigrate();
      await seed();
      break;
    case 'remove-role':
      if (!arg1) {
        console.log('Usage: npx rbac-package remove-role <role-name>');
        break;
      }
      await removeRole(arg1);
      break;
    case 'assign-perm':
      if (!arg1 || !arg2) {
        console.log('Usage: npx rbac-package assign-perm <role-name> <permission-name>');
        break;
      }
      await assignPerm(arg1, arg2);
      break;
    case 'remove-perm':
      if (!arg1) {
        console.log('Usage: npx rbac-package remove-perm <permission-name>');
        break;
      }
      await removePerm(arg1);
      break;
    case 'list-roles':
      await listRoles();
      break;
    case 'list-perms':
      await listPerms();
      break;
    case 'assign-role':
      if (!arg1 || !arg2) {
        console.log('Usage: npx rbac-package assign-role <role-name> <subject-id> [subject-type]');
        break;
      }
      await assignRole(arg1, arg2, arg3 || 'user');
      break;
    case 'remove-role-from-subject':
      if (!arg1 || !arg2) {
        console.log('Usage: npx rbac-package remove-role-from-subject <role-name> <subject-id> [subject-type]');
        break;
      }
      await removeRoleFromSubject(arg1, arg2, arg3 || 'user');
      break;
    case 'create-role':
      if (!arg1) {
        console.log('Usage: npx rbac-package create-role <role-name> [description]');
        break;
      }
      await createRole(arg1, arg2);
      break;
    case 'create-perm':
      if (!arg1) {
        console.log('Usage: npx rbac-package create-perm <permission-name> [description]');
        break;
      }
      await createPerm(arg1, arg2);
      break;
    case 'delete-role':
      if (!arg1) {
        console.log('Usage: npx rbac-package delete-role <role-name>');
        break;
      }
      await deleteRole(arg1);
      break;
    case 'delete-perm':
      if (!arg1) {
        console.log('Usage: npx rbac-package delete-perm <permission-name>');
        break;
      }
      await deletePerm(arg1);
      break;
    default:
      console.log(`
Usage:
  npx rbac-package copy-schema                  # Copy RBAC models to your Prisma folder
  npx rbac-package migrate                      # Run Prisma migrations
  npx rbac-package seed                         # Seed default roles and permissions
  npx rbac-package setup                        # Copy schema + migrate + seed in one command
  npx rbac-package remove-role <name>           # Remove a role
  npx rbac-package assign-perm <role> <perm>    # Assign permission to role
  npx rbac-package remove-perm <name>           # Remove a permission
  npx rbac-package list-roles                   # List all roles and their permissions
  npx rbac-package list-perms                   # List all permissions and their roles
  npx rbac-package assign-role <role> <subject-id> [subject-type]     # Assign role to subject
  npx rbac-package remove-role-from-subject <role> <subject-id> [subject-type] # Remove role from subject
  npx rbac-package create-role <name> [description]       # Create a new role
  npx rbac-package create-perm <name> [description]       # Create a new permission
  npx rbac-package delete-role <name>           # Delete a role
  npx rbac-package delete-perm <name>           # Delete a permission
      `);
      break;
  }

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
