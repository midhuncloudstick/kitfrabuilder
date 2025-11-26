
import { Task } from "@/samples/SampleDatas";
import { KanbanBoard } from "./KanbanBoard";
import { Milestoneinterface } from "@/redux/slices/milestoneSlice";

// interface Task {
//   id: string;
//   name: string;
//   status: string;
//   priority: string;
//   description: string;
//   assignees: string[];
//   startDate: Date;
//   endDate: Date;
//   timeType: string;
//   timeValue: string;
//   thumbnail?: string;
//   files?: string[];
//   taskType?: string;
//   parent?: string;
//   taskCost?: string;
//   milestone?: string;
//   progress?: number;
// }


interface KanbanBoardProps {
  projectid: any;
  milestone:Milestoneinterface

}
export function TasksTable({ projectid,milestone }: KanbanBoardProps) {
  
  return (
    <div>
      
      <KanbanBoard milestone={milestone} projectid={projectid} />
    </div>
  );
}


