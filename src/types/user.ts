import { Role } from "./role";
import { Ticket } from "./ticket";

export interface User{
    ID?:number;
    CreatedAt?: string | "" | null;
    UpdatedAt?: string | "" | null;
    DeletedAt?: string | "" | null;
    firstname: string;
    lastname: string;
    username?: string;
    email: string;
    phone_number?: string;
    password?: string;
    role?:Role;
    role_id?: number;
    department_id?: number;
    department?:any;
    region?: string;
    is_active?: boolean;
    purpose?: string;
    user_type?: "internal" | "external"|null;
    profile_image?: string;
    is_admin_verified?: boolean;
    join_date?: string;
    employee_id?: string;
    date_of_birth?:string;
    blood_group?: string;
    gender?: string;
    marital_status?: string;
    postal_code?: string;
    address1?:string;
    address2?:string;
    state?:string;
    country?:string;
    personal_email?: string;
    personal_phone_number?: string;
    district?: string; // Added district field
    zoneId?: string;
    manager?: string;
    manager_details?:User;
    status?: string;
}

// interface Contractor {
//     ID: number;
//     CreatedAt: string;
//     UpdatedAt: string;
//     DeletedAt: string | null;
//     firstname: string;
//     lastname: string;
//     username: string;
//     email: string;
//     phone_number: string;
//     password: string;
//     [key: string]: any; // Add more properties if needed
//   }
//   interface RegionalHead {
//     id: number;
//     first_name: string;
//     last_name: string;
//     email: string;
//     phone: string;
//   }




