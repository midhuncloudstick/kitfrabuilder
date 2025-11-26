export interface Timesheet{
  ID: number;
  CreatedAt: string; // ISO date string
  UpdatedAt: string; // ISO date string
  DeletedAt: string | null;
  subtask_id: number;
  date: string; // ISO date string
  timesheet_description: string;
  time_spent: number;
  total_time_spent:number;
}