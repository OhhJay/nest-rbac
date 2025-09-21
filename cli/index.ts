#!/usr/bin/env node
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

import { assignRole } from './commands/assign-role';
import { copySchema } from './commands/copy-schema';
import { runMigrate } from './commands/migrate';
import { seed } from './commands/seed';
import { removeRole } from './commands/remove-role';
import { removeRoleFromSubject } from './commands/remove-role-from-subject';
import { assignPerm } from './commands/assign-perm';
import { removePerm } from './commands/remove-perm';
import { listRoles } from './commands/list-roles';
import { listPerms } from './commands/list-perms';

yargs(hideBin(process.argv))
  .command('copy-schema', 'Copy RBAC Prisma schema', {}, copySchema)
  .command('migrate', 'Run Prisma migrations', {}, runMigrate)
  .command('seed', 'Seed default roles & permissions', {}, seed)
  .command('assign-role <roleName> <subjectId> [subjectType]', 'Assign role to subject', {}, (argv) =>
    assignRole(argv.roleName as string, argv.subjectId as string, argv.subjectType as string || 'user')
  )
  .command('remove-role <roleName>', 'Remove a role entirely', {}, (argv) =>
    removeRole(argv.roleName as string)
  )
  .command('remove-role-from-subject <roleName> <subjectId> [subjectType]', 'Remove role from subject', {}, (argv) =>
    removeRoleFromSubject(argv.roleName as string, argv.subjectId as string, argv.subjectType as string || 'user')
  )
  .command('assign-perm <roleName> <permName>', 'Assign permission to role', {}, (argv) =>
    assignPerm(argv.roleName as string, argv.permName as string)
  )
  .command('remove-perm <permName>', 'Remove a permission entirely', {}, (argv) =>
    removePerm(argv.permName as string)
  )
  .command('list-roles', 'List all roles', {}, listRoles)
  .command('list-perms', 'List all permissions', {}, listPerms)
  .command('setup', 'Copy schema + migrate + seed', {}, async () => {
    await copySchema();
    runMigrate();
    await seed();
  })
  .demandCommand()
  .help()
  .parse();
