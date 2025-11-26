import { Contractor } from "@/redux/slices/projectSlice";
import {User} from "@/types/user"





export interface SubTask {
  ID?: any;
  CreatedAt?: string;
  UpdatedAt?: string;
  DeletedAt?: string | null;
  project_id?: number;
  task_id?: number;
  subtask_name?: string;
  subtask_description?: string;
  start_date?: string;
  end_date?: string;
  subtask_priority?: string;
  subtask_status?: string;
  subtask_files?: SubtaskFile[];
  subtask_file_ids?: number[];
  subtask_thumbnail?: string;
  subtask_cost?: string;
  milestone_id?: number;
  Milestone?: Milestone;
  assignee_ids?: number[];
  Assignees?: Contractor[];
  parent?: string;
  assignees?: Contractor[];
  timeType?: string;
  timeValue?: string;
  assignees_ids?: number[];
  files?: string | [];
  fileObjects?: [];
  subtaskProgress?: string;
  title?: string;
  latitude?: string;
  longitude?: string;
  taskid?: number;
  subtaskid?: number;
}


export interface SubtaskFile {
        id: number;
        subtask_id: number;
        file_name: string;
        file_path: string;
        file_type: string;
        created_at: string;
      }
      
      export interface Milestone {
        ID: number;
        CreatedAt: string;
        UpdatedAt: string;
        DeletedAt: string | null;
        milestone_title: string;
        milestone_description: string;
        due_date: string;
        status: string;
        milestone_fund_allocation: string;
        project_id: number;
      }
      
      export interface Assignee {
        ID: number;
        CreatedAt: string;
        UpdatedAt: string;
        DeletedAt: string | null;
        firstname: string;
        lastname: string;
        email: string;
        phone_number: string;
        role_id: number;
        department_id: number | null;
        region: string;
        is_active: boolean;
        purpose: string;
        user_type: string;
        profile_image: string;
        is_email_verified: boolean;
        join_date: string;
        employee_id: string;
        date_of_birth: string;
        blood_group: string;
        gender: string;
        marital_status: string;
        job_post: string;
        address1: string;
        address2: string;
        country: string;
        state: string;
        district: string;
        pin: string;
        personal_email: string;
        personal_phone_number: string;
      }
      
      export interface subtaskHistory {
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

      //  export interface SubTask {
      //   ID: number;
      //   subtask_name: string;
      //   subtask_status: "Not Started" | "In Progress" | "Completed";
      //   taskType: string;
      //   subtask_priority: "Low" | "Medium" | "High";
      //   subtask_description: string;
      //   assignees: string[];
      //   start_date: string;
      //   end_date: string;
      //   parent: string;
      //   subtask_cost: string;
      //   milestone_id: number;
      //   timeType: string;
      //   timeValue: string;
      //   progress?: number;
      //   subtask_thumbnail?: string;
      //   files?: [];
      //   assignees_ids: number[];
      // }
