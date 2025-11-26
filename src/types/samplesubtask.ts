  export interface SubTask {
  ID: number;
   subtask_name: string;
   subtask_status: "Not Started" | "In Progress" | "Completed";
   taskType: string;
   subtask_priority: "Low" | "Medium" | "High";
   subtask_description: string;
   assignees: string[];
   start_date: string;
   end_date: string;
   parent: string;
   subtask_cost: string;
   milestone_id: number;
   timeType: string;
   timeValue: string;
   progress?: number;
  subtask_thumbnail?: string;
   files?: [];
   assignees_ids: number[];
}