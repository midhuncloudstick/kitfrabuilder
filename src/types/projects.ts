import {User} from "@/types/user"


export interface ProjectUpdates{
    ID: number | any;
    CreatedAt? :string;
    UpdatedAt?:string;
    DeletedAt?:null;
    user_id: number;
    project_id: number;
    title: string;
    description: string;
    voice_messages: [],
    location: string;
    longitude: number;
    latitude: number;
    files: { file_path: string }[];
}


export interface projectHistory {
    id: number;
    project_id: number;
    type: string;
    date: string;
    status: string;
    description: string;
    created_by: number;
    created_at?: string 
    user: User;
  }