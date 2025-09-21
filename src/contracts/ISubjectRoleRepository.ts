export interface ISubjectRoleRepository {
  findById(id: string): Promise<any>;
  findBySubjectId(subjectId: string): Promise<any[]>;
  findByRoleId(roleId: string): Promise<any[]>;
  findAll(): Promise<any[]>;
  create(data: any): Promise<any>;
  delete(id: string): Promise<any>;
  deleteBySubjectId(subjectId: string): Promise<any>;
}