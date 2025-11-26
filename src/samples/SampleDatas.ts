import { Contractor } from "@/redux/slices/projectSlice";

export interface Milestone {
  ID?: number;
  CreatedAt?: string;
  UpdatedAt?: string;
  DeletedAt?: string | null;
  title?: string;
  description?: string;
  dueDate?: Date | string;
  status?: string;
  fundAllocation?: string;
  projectID?: number;
  reason?: string;
  }

export type TaskStatus = "NotStarted" | "InProgress" | "Completed";
export type TaskPriority = "low" | "medium" | "high";


  export interface Subtask {
    id: string;
    name: string;
    status: TaskStatus;
    priority: TaskPriority;
    progress: number;
    description: string;
    assignees_ids: number[];
    startDate: Date;
    endDate: Date;
    timeType: string;
    timeValue: string;
    thumbnail: string;
   
    assignees: Contractor[] ;
  }

  export interface Task {
    ID?: string;
    name?: string;
    status?: "NotStarted" | "InProgress" | "Completed";
    taskCost?: string;
    priority?: "low" | "medium" | "high";
    description?: string;
    assignees_ids?: number[];
    startDate?: string; // Ensure string type for consistency
    endDate?: string;
    timeType?: "days" | "hours";
    timeValue?: string;
    thumbnail?: string;
    files?: string[];         // for uploaded URLs
    fileObjects?: File[];
    CreatedAt?:string;
    UpdatedAt?:string;
    DeletedAt?:string;
    title?:string;
    longitude?:string;
    latitude?:string;
    taskProgress?:string;
    // assignees?:[]
    contractorID?:number
    assignees?: Contractor[];
    task_files?:any

    
  
 
}



export interface SubTask {
  ID: number;
   subtask_name: string;
   subtask_status: "Not Started" | "In Progress" | "Completed";
   taskType: string;
   subtask_priority: "low" | "medium" | "high";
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



export const sampleMilestones: Milestone[] = [
    {
      id: "1",
      title: "Foundation Work Completion",
      description:
        "Complete the foundation work including excavation, reinforcement, and concrete pouring for the main building structure.",
      dueDate: new Date(2024, 5, 15),
      status: "Milestone Requested",
      "fund Allocation": 2500000
    },
    {
      id: "2",
      title: "Structural Framework",
      description:
        "Erection of structural steel framework and completion of all column and beam work up to the roof level.",
      dueDate: new Date(2024, 7, 30),
      status: "Not Started",
      "fund Allocation": 3500000
    },
    {
      id: "3",
      title: "MEP Installation",
      description:
        "Installation of Mechanical, Electrical, and Plumbing systems throughout the building.",
      dueDate: new Date(2024, 9, 20),
      status: "Approved",
      "fund Allocation": 1800000
    },
    {
      id: "4",
      title: "Interior Finishing",
      description:
        "Complete all interior works including flooring, wall finishing, ceiling work, and woodwork installation.",
      dueDate: new Date(2024, 11, 10),
      status: "Denied",
      "fund Allocation": 2200000
    },
  ];

// export const sampleMilestones: Milestone[] = [
//     // {
//     //   id: "1",
//     //   title: "Foundation Work Completion",
//     //   description:
//     //     "Complete the foundation work including excavation, reinforcement, and concrete pouring for the main building structure.",
//     //   dueDate: new Date(2024, 5, 15),
//     //   status: "Milestone Requested",
//     //   fundAllocation: 2500000
//     // },
//     // {
//     //   id: "2",
//     //   title: "Structural Framework",
//     //   description:
//     //     "Erection of structural steel framework and completion of all column and beam work up to the roof level.",
//     //   dueDate: new Date(2024, 7, 30),
//     //   status: "Not Started",
//     //   fundAllocation: 3500000
//     // },
//     // {
//     //   id: "3",
//     //   title: "MEP Installation",
//     //   description:
//     //     "Installation of Mechanical, Electrical, and Plumbing systems throughout the building.",
//     //   dueDate: new Date(2024, 9, 20),
//     //   status: "Approved",
//     //   fundAllocation: 1800000
//     // },
//     // {
//     //   id: "4",
//     //   title: "Interior Finishing",
//     //   description:
//     //     "Complete all interior works including flooring, wall finishing, ceiling work, and woodwork installation.",
//     //   dueDate: new Date(2024, 11, 10),
//     //   status: "Denied",
//     //   fundAllocation: 2200000
//     // },
//   ];

// export  const subTasks : SubTask[] =[
//   // {
//   //     id: "1",
//   //     name: "Site Preparation",
//   //     status: "not_started",
//   //     priority: "High",
//   //     progress:0,
//   //     description: "Clear and level the site for foundation work",
//   //     assignees: ["John Doe"],
//   //     startDate: new Date("2024-03-01"),
//   //     endDate: new Date("2024-03-02"),
//   //     timeType: "days",
//   //     timeValue: "2",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1581090700227-1e37b190418e?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   },
//   //   {
//   //     id: "2",
//   //     name: "Material Procurement",
//   //     status: "not_started",
//   //     priority: "Medium",
//   //     progress:0,
//   //     description: "Order and receive construction materials",
//   //     assignees: ["Mike Smith"],
//   //     startDate: new Date("2024-03-02"),
//   //     endDate: new Date("2024-03-04"),
//   //     timeType: "days",
//   //     timeValue: "3",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1602491673173-7f10ac2613b6?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   },
//   //   {
//   //     id: "3",
//   //     name: "Safety Inspection",
//   //     status: "not_started",
//   //     priority: "Low",
//   //     progress:0,
//   //     description: "Inspect site for safety compliance before work begins",
//   //     assignees: ["John Doe"],
//   //     startDate: new Date("2024-03-04"),
//   //     endDate: new Date("2024-03-05"),
//   //     timeType: "days",
//   //     timeValue: "2",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   },
//   //   {
//   //     id: "4",
//   //     name: "Excavation",
//   //     status: "in_progress",
//   //     priority: "High",
//   //     progress:15,
//   //     description: "Excavate the site to prepare for foundation work",
//   //     assignees: ["John Doe"],
//   //     startDate: new Date("2024-03-05"),
//   //     endDate: new Date("2024-03-07"),
//   //     timeType: "days",
//   //     timeValue: "3",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1590274853856-f22d5ee3d228?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   },
//   //   {
//   //     id: "5",
//   //     name: "Laying Reinforcement",
//   //     status: "in_progress",
//   //     priority: "High",
//   //     progress:20,
//   //     description: "Lay down steel reinforcement for the foundation",
//   //     assignees: ["Mike Smith"],
//   //     startDate: new Date("2024-03-07"),
//   //     endDate: new Date("2024-03-09"),
//   //     timeType: "days",
//   //     timeValue: "3",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1581090700227-1e37b190418e?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   },
//   //   {
//   //     id: "6",
//   //     name: "Concrete Pouring",
//   //     status: "in_progress",
//   //     priority: "Medium",
//   //     progress:34,
//   //     description: "Pour and level the concrete for the foundation",
//   //     assignees: ["John Doe", "Mike Smith"],
//   //     startDate: new Date("2024-03-09"),
//   //     endDate: new Date("2024-03-11"),
//   //     timeType: "days",
//   //     timeValue: "3",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1594904351111-7b6e59335e88?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   },
//   //   {
//   //     id: "7",
//   //     name: "Formwork Removal",
//   //     status: "in_progress",
//   //     priority: "Low",
//   //     progress:60,
//   //     description: "Remove formwork after concrete has set",
//   //     assignees: ["Mike Smith"],
//   //     startDate: new Date("2024-03-12"),
//   //     endDate: new Date("2024-03-13"),
//   //     timeType: "days",
//   //     timeValue: "2",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1590274853856-f22d5ee3d228?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   },
//   //   {
//   //     id: "8",
//   //     name: "Curing Process",
//   //     status: "completed",
//   //     priority: "Medium",
//   //     progress:100,
//   //     description: "Allow concrete to cure properly for structural integrity",
//   //     assignees: ["John Doe"],
//   //     startDate: new Date("2024-03-13"),
//   //     endDate: new Date("2024-03-15"),
//   //     timeType: "days",
//   //     timeValue: "3",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1602491673173-7f10ac2613b6?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   },
//   //   {
//   //     id: "9",
//   //     name: "Final Inspection",
//   //     status: "completed",
//   //     priority: "High",
//   //     progress:100,
//   //     description: "Conduct final inspection to ensure quality standards",
//   //     assignees: ["Mike Smith"],
//   //     startDate: new Date("2024-03-15"),
//   //     endDate: new Date("2024-03-15"),
//   //     timeType: "days",
//   //     timeValue: "1",
//   //     thumbnail:
//   //       "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
//   //   }
//     ,]
  

  //   export const tasks = [
  //     {
  //       id: "1",
  //       name: "Foundation Work",
  //       status: "in_progress" as "in_progress",
  //       taskCost: "75000",
  //       priority: "High" as "High",
  //       description: "Complete the foundation work for the main building",
  //       assignees: ["John Doe", "Mike Smith"],
  //       startDate: new Date("2024-03-01").toISOString(),
  //       endDate: new Date("2024-03-15").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "15",
  //       thumbnail: "https://images.unsplash.com/photo-1590274853856-f22d5ee3d228?w=800"
  //     },
  //     {
  //       id: "2",
  //       name: "Electrical Wiring",
  //       status: "not_started" as "not_started",
  //       taskCost: "50000",
  //       priority: "Medium" as "Medium",
  //       description: "Install electrical wiring throughout the building",
  //       assignees: ["Sarah Johnson"],
  //       startDate: new Date("2024-03-16").toISOString(),
  //       endDate: new Date("2024-03-30").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "14",
  //       thumbnail: "https://images.unsplash.com/photo-1565608438257-fac3c27beb36?w=800"
  //     },
  //     {
  //       id: "3",
  //       name: "Plumbing Installation",
  //       status: "not_started" as "not_started",
  //       taskCost: "60000",
  //       priority: "High" as "High",
  //       description: "Complete plumbing work for all floors",
  //       assignees: ["Robert Wilson"],
  //       startDate: new Date("2024-03-20").toISOString(),
  //       endDate: new Date("2024-04-05").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "16",
  //       thumbnail: "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=800"
  //     },
  //     {
  //       id: "4",
  //       name: "HVAC System Setup",
  //       status: "completed" as "completed",
  //       taskCost: "90000",
  //       priority: "High" as "High",
  //       description: "Install and test HVAC systems",
  //       assignees: ["Emily Brown", "David Clark"],
  //       startDate: new Date("2024-02-15").toISOString(),
  //       endDate: new Date("2024-03-01").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "14",
  //       thumbnail: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800"
  //     },
  //     {
  //       id: "5",
  //       name: "Interior Painting",
  //       status: "not_started" as "not_started",
  //       taskCost: "30000",
  //       priority: "Low" as "Low",
  //       description: "Paint all interior walls",
  //       assignees: ["Lisa Anderson"],
  //       startDate: new Date("2024-04-01").toISOString(),
  //       endDate: new Date("2024-04-15").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "14",
  //       thumbnail: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800"
  //     },
  //     {
  //       id: "6",
  //       name: "Window Installation",
  //       status: "in_progress" as "in_progress",
  //       taskCost: "45000",
  //       priority: "Medium" as "Medium",
  //       description: "Install windows in all floors",
  //       assignees: ["Tom Harris"],
  //       startDate: new Date("2024-03-10").toISOString(),
  //       endDate: new Date("2024-03-25").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "15",
  //       thumbnail: "https://images.unsplash.com/photo-1603921326210-6edd2d60ca68?w=800"
  //     },
  //     {
  //       id: "7",
  //       name: "Flooring Work",
  //       status: "not_started" as "not_started",
  //       taskCost: "55000",
  //       priority: "Medium" as "Medium",
  //       description: "Install flooring in all areas",
  //       assignees: ["James Wilson", "Mary Davis"],
  //       startDate: new Date("2024-04-05").toISOString(),
  //       endDate: new Date("2024-04-20").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "15",
  //       thumbnail: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=800"
  //     },
  //     {
  //       id: "8",
  //       name: "Roof Installation",
  //       status: "completed" as "completed",
  //       taskCost: "100000",
  //       priority: "High" as "High",
  //       description: "Complete roof installation",
  //       assignees: ["Peter Thompson"],
  //       startDate: new Date("2024-02-01").toISOString(),
  //       endDate: new Date("2024-02-15").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "14",
  //       thumbnail: "https://images.unsplash.com/photo-1632759145351-1d592919f522?w=800"
  //     },
  //     {
  //       id: "9",
  //       name: "Landscape Design",
  //       status: "not_started" as "not_started",
  //       taskCost: "20000",
  //       priority: "Low" as "Low",
  //       description: "Design and implement landscaping",
  //       assignees: ["Karen White"],
  //       startDate: new Date("2024-04-15").toISOString(),
  //       endDate: new Date("2024-04-30").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "15",
  //       thumbnail: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800"
  //     },
  //     {
  //       id: "10",
  //       name: "Security System Installation",
  //       status: "in_progress" as "in_progress",
  //       taskCost: "85000",
  //       priority: "High" as "High",
  //       description: "Install security cameras and access control",
  //       assignees: ["Chris Martin", "Anna Lee"],
  //       startDate: new Date("2024-03-15").toISOString(),
  //       endDate: new Date("2024-03-30").toISOString(),
  //       timeType: "days" as "days",
  //       timeValue: "15",
  //       thumbnail: "https://images.unsplash.com/photo-1557317605-7457c8c07145?w=800"
  //     }
  // ];
  
  

export const projects = ["KSITIL Office Complex","IT Park Phase II","Smart City Project","Cochin Shipyard Complex"]

export const regions = ["North Kerala","Central Kerala","South Kerala"]

export const Tickets = Array.from({ length: 10 }, (_, i) => ({
  id: `TKT-${(i + 1).toString().padStart(4, "0")}`,
  subject: `Support request ${i + 1}`,
  lastUpdated: new Date(Date.now() - Math.floor(Math.random() * 24 * 60 * 60 * 1000)),
  priority: ["low", "medium", "high"][Math.floor(Math.random() * 3)] as "low" | "medium" | "high",
  status: ["open", "in_progress", "resolved"][Math.floor(Math.random() * 3)] as "open" | "in_progress" | "resolved",
  projectName: ["KSITIL Office Complex", "IT Park Phase II", "Smart City Project", "Cochin Shipyard Complex"][Math.floor(Math.random() * 4)],
  region: ["North Kerala", "South Kerala", "Central Kerala"][Math.floor(Math.random() * 3)],
  requester: `User ${i + 1}`,
  department: ["Sales", "Technical", "Billing"][Math.floor(Math.random() * 3)],
}));