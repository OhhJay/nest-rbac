
export interface IPermissionRepository {
  findById(id: number | string): Promise<any | null>;
  findByName(name: string, moduleName?: string): Promise<any | null>;
  create(data: { name: string; description?: string; moduleId?: number }): Promise<any>;
  assignToRole(roleId: number, permissionId: number): Promise<any>;
  assignToSubject(permissionId: number, subjectId: string, subjectType: string): Promise<any>;
  subjectHasPermission(subjectId: string, subjectType: string, permissionName: string): Promise<number>;
  getPermissionsForSubject(subjectId: string, subjectType: string): Promise<any[]>;
  syncSubjectPermissions(subjectId: string, subjectType: string, permissionIds: number[]): Promise<void>;
}
