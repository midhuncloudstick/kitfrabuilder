import { Subtask, Task } from "@/samples/SampleDatas";
import { Department } from "./department";
import { Project } from "./project";
import { User } from "./user";
import { Region } from "@/redux/slices/regionSlice";

export interface Ticket {
  ID: string;
  subject: string;
  description: string;
  project_id: number;
  task_id: number;
  subtask_id: number;
  department_id: number;
  internal_status: string;
  external_status: string;
  priority: string;
  created_by: number;
  created_date: string;
  closing_date: string;
  last_updated: string;
  regionId: number;
  regionName: string;
  contractorId: number;
  assignedTo: any; // Use proper type if available
  TicketFiles: any; // Use proper type if available
  Departments: Department;
  project: Project;
  task: Task;
  subtask: Subtask;
  users: User;
  assignees: User;
  region: Region;
}