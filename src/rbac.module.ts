// src/rbac.module.ts
import { DynamicModule, Module } from '@nestjs/common'; 
import { AuthorizationService } from './services/authorization/authorization.service';
import { PermissionService } from './services/permission/permission.service';
import { RoleService } from './services/role/role.service';
import { RolesGuard } from './guards/roles.guard';
import { PermissionsGuard } from './guards/permissions.guard';

@Module({})
export class RbacModule {
  static forRoot(options: {
    repositories: {
      role: any;
      permission: any;
    };
  }): DynamicModule {
    return {
      module: RbacModule,
      providers: [
        RoleService,
        PermissionService,
        AuthorizationService,
        { provide: 'RoleRepository', useClass: options.repositories.role },
        { provide: 'PermissionRepository', useClass: options.repositories.permission },
      ],
      exports: [RoleService, PermissionService, AuthorizationService,
        RolesGuard,
        PermissionsGuard],
    };
  }
}
