import { User } from "./user";

export interface Project {
  ID: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: string | null;
  name: string;
  description: string;
  status: string;
  priority: string;
  startDate: string;
  endDate: string;
  address: string;
  city: string;
  district: string;
  districtID: number;
  state: string;InProgress
  country: string;
  postalCode: string;
  latitude: string;
  longitude: string;
  expectedCompletion: string;
  timeAllocated: string;
  fundAllocation: string;
  totalFundAllocation: string;
  totalSpend: string;
  fundRemaining: string;
  fundingAgency: string;
  isActive: boolean;
  contractorID: number | null;
  contractor: User| null;
  siteEngineers: User[];
  staffs?:User[];
  projectFiles: any[];
  projectThumbnail: any | null;
  milestones: any | null;
  tasks: any | null;
  siteEngineerIDs?: any| null;
  regionalHeadID?: number | null;
  regionalHead?:User|null;
  projectProgress:string;
  milestoneProgress:string;
  schedule_status?: string;
}
export interface ProjectWrapper {
  district: string;
  project: Project;
  regional_head: User | null;
  region: any | null; // You can replace `any` with a proper type if available
}


export interface Updates {
  
}