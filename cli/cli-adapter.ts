import { NestFactory } from '@nestjs/core';
import { RbacModule } from '../src/rbac.module';

// Get the adapter from environment variable or default to prisma
const adapter = process.env.RBAC_ADAPTER || 'prisma';
let repositories;

// Load the appropriate repositories based on the adapter
switch (adapter) {
  case 'prisma':
    repositories = {
      role: require('../src/adapters/prisma-role.repository').PrismaRoleRepository,
      permission: require('../src/adapters/prisma-permission.repository').PrismaPermissionRepository,
    };
    break;
  case 'typeorm':
    repositories = {
      role: require('../src/adapters/typeorm-role.repository').TypeOrmRoleRepository,
      permission: require('../src/adapters/typeorm-permission.repository').TypeOrmPermissionRepository,
    };
    break;
  default:
    throw new Error(`Unsupported RBAC adapter: ${adapter}`);
}

// Create and export the NestJS application context
export async function createApp() {
  return await NestFactory.createApplicationContext(
    RbacModule.forRoot({ repositories })
  );
}

// Export the adapter type for use in command files
export { adapter };