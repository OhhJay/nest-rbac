
export interface ISubjectRoleRepository {
    assignRole(subjectId: string, subjectType: string, roleId: number): Promise<any>;
    getRoles(subjectId: string, subjectType: string): Promise<any[]>;
  }
  