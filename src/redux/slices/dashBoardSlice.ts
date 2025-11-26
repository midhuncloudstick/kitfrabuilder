import { api } from "@/services/EventServices";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { stat } from "fs";

export interface Milestoneinterface {
  ID: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
  title: string;
  description?: string;
  dueDate?: string;
  status: string;
  fundAllocation: string;
  projectID: number;
  reason?: string;
  name:string;
}

export interface SearchData {
  Milestone?: Milestones[];
  Project?: Projects[];
  ProjectUpdate?: ProjectUpdatess[];
  SubTask?: SubTaskss[];
  SubTaskUpdate?: SubTaskUpdatess[];
  Task?: Taskss[];
  TaskUpdate?: TaskUpdatess[];
}
interface Milestones {
  project_id: number;
  project_name: string;
  title: string;
}
interface Projects {
  address: string;
  name: string;
  project_id: number;
}
interface ProjectUpdatess {
  project_id: number;
  project_name: string;
  title: string;
}
interface SubTaskss {
  project_id: number;
  subtask_id: number;
  subtask_name: string;
  task_id: number;
  milestone_id:number;
}
interface SubTaskUpdatess {
  project_id: number;
  subtask_id: number;
  subtask_name: string;
  task_id: number;
  title: string;
}
interface Taskss {
  project_id: number;
  task_id: number;
  task_name: string;
  milestone_id:number;
}
interface TaskUpdatess {
  project_id: number;
  task_id: number;
  task_name: string;
  title: string;
}


interface MilestoneState {
  milestones: Milestoneinterface[];
  loading: boolean;
  createLoading: boolean;
  searchData?: SearchData | null;
  error: string | null;
  dashboardView: DashboardView | null;
  currentPage:number,
  totalPage:number,
}

interface DashboardView 
   {
    OnSchedule: string;
    TotalActiveProjects:number;
    TotalTeamMembers: number;
  }

const initialState: MilestoneState = {
  milestones: [],
  loading: false,
  searchData: null,
  dashboardView:null,
  createLoading: false,
  error: null,
  currentPage:1,
  totalPage:1,
};

// export const GetMilestonOfProjectid = createAsyncThunk(
//   "milestone/get",
//   async (
//     {
//       projectid,
//       page,
//       limit,
//       search,
//     }: { projectid: string; page?: number; limit?: number; search?: string },
//     { rejectWithValue }
//   ) => {
//     try {
//       const userId = localStorage.getItem("userid")
//       const baseUrl = `/api/v1/users/${userId}/project/${projectid}/milestone`;
//       const queryParams = new URLSearchParams();

//       if (page) queryParams.append("page", page.toString());
//       if (limit) queryParams.append("limit", limit.toString());
//       if (search !== undefined && search !== null && search !== "") queryParams.append("search", String(search));
      
//       const url = `${baseUrl}?${queryParams.toString()}`;

//       const result = await api.getEvents(url);
//       return result.data;
//     } catch (error: unknown) {
//       if (axios.isAxiosError(error)) {
//         const errorMessage =
//           error.response?.data?.error || "An unexpected error occurred.";
//         return rejectWithValue(errorMessage);
//       }
//       return rejectWithValue("An unexpected error occurred.");
//     }
//   }
// );

export const GetDashboradView = createAsyncThunk(
  "dashboard/getview",
  async (
    _,
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")
      const url = `/api/v1/users/${userId}/dashboard`;

      const result = await api.getEvents(url);
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data|| "An unexpected error occurred.";
        return rejectWithValue(error);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const golabsreach = createAsyncThunk(
  'dashBoard/golabsreach',
  async (term:string, { rejectWithValue }) => {
    try {
       const userId = localStorage.getItem('userid');
      const response = await api.getEvents(`/api/v1/users/${userId}/projects/search?term=${term}`);
      ////console.log('====================================');
      ////console.log(response.data);
      ////console.log('====================================');
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| "fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
)



const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(GetDashboradView.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(GetDashboradView.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboardView = action.payload.message as DashboardView;})
      .addCase(GetDashboradView.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(golabsreach.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(golabsreach.fulfilled, (state, action) => {
        state.loading = false;
        state.searchData = action.payload
      })
      .addCase(golabsreach.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
    }})

export default dashboardSlice.reducer;
