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

interface MilestoneEntry {
  id: number;
  milestone_id: number;
  milestone_name: string;
  user_id: number;
  user_name: string;
  status: "Requested" | "Verified_by_Site_Engineer" |'Verified_by_Regional_head'|'Approved'| "Denied"; // Using a union type for possible status values
  description: string;
  date: string; // Assuming date is in 'YYYY-MM-DD' format
}

/**
 * Interface for the main data structure.
 */
interface MilestoneData {
  current_status: string; // Can be a specific union type if known, e.g., "Denied" | "Approved"
  data: MilestoneEntry[][]; // An array of arrays of MilestoneEntry objects
}

interface MilestoneState {
  milestones: Milestoneinterface[];
  loading: boolean;
  createLoading: boolean;
  error: string | null;
  currentPage:number,
  totalPage:number,
  milestoneHistory: MilestoneData | null; // Assuming this is the structure of the milestone history
}

const initialState: MilestoneState = {
  milestones: [],
  loading: false,
  createLoading: false,
  error: null,
  currentPage:1,
  totalPage:1,
  milestoneHistory: null, // Initialize with null or an empty object if needed
};

export const GetMilestonOfProjectid = createAsyncThunk(
  "milestone/get",
  async (
    {
      projectid,
      page,
      limit,
      search,
    }: { projectid: string; page?: number; limit?: number; search?: string },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")
      const baseUrl = `/api/v1/users/${userId}/project/${projectid}/milestone`;
      const queryParams = new URLSearchParams();

      if (page) queryParams.append("page", page.toString());
      if (limit) queryParams.append("limit", limit.toString());
      if (search !== undefined && search !== null && search !== "") queryParams.append("search", String(search));
      
      const url = `${baseUrl}?${queryParams.toString()}`;

      const result = await api.getEvents(url);
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);
export const CreateMileStone = createAsyncThunk(
  "milestone/create",
  async (
    {
      projectid,
      data,
    }: {
      projectid: string;
      data: {
        title: string;
        description?: string;
        dueDate?: Date;
        status?: string;
        fundAllocation?: string;
      };
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")
      const url = `/api/v1/users/${userId}/project/${projectid}/milestone`;
      const result = await api.postEvents(url, data);
      ////console.log("==================create milestone ==================");
      ////console.log(result.data);
      ////console.log("====================================");
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);
export const EditMileStone = createAsyncThunk(
  "milestone/Edit",
  async (
    {
      projectid,
      data,
      id,
    }: {
      projectid: string;
      data: {
        title: string;
        description?: string;
        dueDate?: Date;
        status?: string;
        fundAllocation?: string;
      },
      id:number|string,
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")

      const url = `/api/v1/users/${userId}/project/${projectid}/milestone/${id}`;
      const result = await api.putEvent(url, data);
      ////console.log("==================create milestone ==================");
      ////console.log(result.data);
      ////console.log("====================================");
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const deleteMileStone = createAsyncThunk(
  "milestone/delete",
  async (
    {
      projectid,
      id,
    }: {
      projectid: string;
      id:number|string,
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")

      const url = `/api/v1/users/${userId}/project/${projectid}/milestone/${id}`;
      const result = await api.deleteEvents(url);
      ////console.log("==================delete milestone ==================");
      ////console.log(result.data);
      ////console.log("====================================");
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const UpdateMileStoneStatus = createAsyncThunk(
  "milestone/statusUpdate",
  async (
    {
      projectid,
      data,
      id,
    }: {
      projectid: string;
      data: {
        status: string;
        description?: string;
      },
      id:number|string,
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")

      const url = `/api/v1/users/${userId}/project/${projectid}/milestone/${id}`;
      const result = await api.patchEvent(url, data);
      ////console.log("==================create milestone ==================");
      ////console.log(result.data);
      ////console.log("====================================");
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);
export const UpdateMileStoneRequest = createAsyncThunk(
  "milestone/request",
  async (
    {
      projectid,
      data,
      id,
    }: {
      projectid: string;
      data: {
        status: string;
        reason?: string;
      },
      id:number|string,
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")

      const url = `/api/v1/users/${userId}/project/${projectid}/milestone/${id}/request`;
      const result = await api.patchEvent(url, {});
      ////console.log("==================create milestone ==================");
      ////console.log(result.data);
      ////console.log("====================================");
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const RequestMileStone = createAsyncThunk(
  "milestone/request",
  async (
    {
      projectid,
      id,
    }: {
      projectid: string;
     
      id:number|string,
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")

      const url = `api/v1/users/${userId}/project/${projectid}/milestone/${id}/request`;
      const result = await api.patchEvent(url,{});
      ////console.log("==================create milestone ==================");
      ////console.log(result.data);
      ////console.log("====================================");
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const MileStoneStatusHistory = createAsyncThunk(
  "milestone/StatusHistory",
  async (
    {
      projectid,
      id,
    }: {
      projectid: string;
     
      id:number|string,
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")

      const url = `api/v1/users/${userId}/project/${projectid}/milestone/${id}/status`;
      const result = await api.getEvents(url);
      ////console.log("==================create milestone ==================");
      ////console.log(result.data);
      ////console.log("====================================");
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);



const milestoneSlice = createSlice({
  name: "milestone",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(GetMilestonOfProjectid.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(GetMilestonOfProjectid.fulfilled, (state, action) => {
        state.loading = false;
        state.milestones = action.payload.message.milestones;
        state.currentPage = action.payload.message.page
        state.totalPage = action.payload.message.total_pages
      })
      .addCase(GetMilestonOfProjectid.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(CreateMileStone.pending, (state) => {
        state.createLoading = true;
        state.error = null;
      })
      .addCase(CreateMileStone.fulfilled, (state, action) => {
        state.createLoading = false;
        state.milestones = action.payload.message.milestones;
        state.currentPage = action.payload.message.page;
        state.totalPage = action.payload.message.total_pages
      })
      .addCase(CreateMileStone.rejected, (state, action) => {
        state.createLoading = false;
        state.error = action.payload as string;
      })
      .addCase(EditMileStone.pending,(state)=>{
        state.loading = true
        state.error =null
      })
      .addCase(EditMileStone.fulfilled, (state, action) => {
        state.loading = false;
      
       
      })
      .addCase(EditMileStone.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
       .addCase(UpdateMileStoneStatus.pending,(state)=>{
        state.loading = true
        state.error =null
      })
      .addCase(UpdateMileStoneStatus.fulfilled, (state, action) => {
        state.loading = false;
      
       
      })
      .addCase(UpdateMileStoneStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
       .addCase(deleteMileStone.pending,(state)=>{
        state.loading = true
        state.error =null
      })
      .addCase(deleteMileStone.fulfilled, (state, action) => {
        state.loading = false;
      
       
      })
      .addCase(deleteMileStone.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(MileStoneStatusHistory.pending,(state)=>{
        state.loading = true
        state.error =null
      })
      .addCase(MileStoneStatusHistory.fulfilled, (state, action) => {
        state.milestoneHistory = action.payload.message;
        state.loading = false;
      
       
      })
      .addCase(MileStoneStatusHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
  },
});

export default milestoneSlice.reducer;
