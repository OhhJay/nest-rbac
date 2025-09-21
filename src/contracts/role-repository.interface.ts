
export interface IRoleRepository {
  findById(id: number | string): Promise<any | null>;
  findByName(name: string): Promise<any | null>;
  create(data: { name: string; description?: string }): Promise<any>;
  assignToSubject(subjectId: string, subjectType: string, roleId: number): Promise<any>;
  removeFromSubject(subjectId: string, subjectType: string, roleId: number): Promise<any>;
  getRolesForSubject(subjectId: string, subjectType: string): Promise<any[]>;
  getPermissionsForRole(roleId: number,): Promise<any[]>;
  syncPermissions(roleId: number, permissionIds: number[]): Promise<void>;
}
