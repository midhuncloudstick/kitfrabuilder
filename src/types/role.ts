export interface Role {
  id: number;
  name: string;
  description: string;
  reports_to: number | null;
  sub_roles: Role[] |null;
  status?: boolean;
  type:string;
  access_control:string;
}