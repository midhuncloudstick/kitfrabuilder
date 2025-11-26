import {User} from "@/types/user"


export interface taskHistory {
  id: number;
  project_id: number;
  type: string;
  date: string;
  status: string;
  description: string;
  created_by: number;
  createdAt?: string 
  user: User;
}


