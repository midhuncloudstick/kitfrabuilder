export interface Department {
  id?: number;
  name: string;
  image?: string;
  status?:boolean;
  description?:string;
}

export interface DepartmentResponseMessage {
  departments: Department[];
  limit: number;
  page: number;
  total_pages: number;
}

export interface DepartmentAPIResponse {
  message: DepartmentResponseMessage;
  success: boolean;
}



export interface Manager {
  ID?: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: string | null;
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  phone_number: string;
  role_id: number;
  department_id: number | null;
  region: string;
  is_active: boolean;
  purpose: string;
  user_type: string;
  profile_image: string;
  is_admin_verified: boolean;
  join_date: string;
  employee_id: string;
  date_of_birth: string;
  blood_group: string;
  gender: string;
  marital_status: string;
  pin: string;
  personal_email: string;
  personal_phone_number: string;
}

export interface Regions{
  regionID: number;
  regionName: string;
}