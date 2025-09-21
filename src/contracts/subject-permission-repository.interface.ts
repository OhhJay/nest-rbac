
export interface ISubjectPermissionRepository {
  assignPermission(subjectId: string, subjectType: string, permissionId: number): Promise<any>;
  getPermissions(subjectId: string, subjectType: string): Promise<any[]>;
  hasPermission(subjectId: string, subjectType: string, permissionName: string): Promise<number>;
}
