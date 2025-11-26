import { api } from "@/services/EventServices";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

interface ProjectStatusData {
  percentages: {
    Completed: number;
    Draft: number;
    InProgress: number;
    NotStarted: number;
    OnHold: number;
    Overdue: number;
  };
  status_counts: {
    Completed: number;
    Draft: number;
    InProgress: number;
    NotStarted: number;
    OnHold: number;
    Overdue: number;
  };
  total_projects: number;
}

interface DistrictProjectCount {
  [district: string]: number;
}


interface ProjectStatusCount {
  [status: string]: number; // e.g., "NotStarted", "InProgress", etc.
}

interface DistrictProjects {
  [projectName: string]: ProjectStatusCount;
}

interface DistrictWiseProjectData {
  [district: string]: DistrictProjects;
}

interface urnCompleteReportData {
    month:string,
    total:number,
    completed:number,
    uncompleted:number
}

interface urnstaff{
    user_id: number,
    user_name: string,
    email: string,
    total: number,
    completed: number
}

interface ProjectOverdue {
    contractor: string;
    projectName: string;
    dueDate: string;
    daysDelayed: number;
    totalDays: number;
    month: string;
}


interface reportInitialState {
StatusDistribution :ProjectStatusData|null
DistrictwiseProject:DistrictProjectCount|null
DistrictWiseStatus:urnstaff[]
ProjectOverdue :ProjectOverdue[]|null,
loading: boolean,
error: string | null;
}

 const   initialState :reportInitialState ={
    StatusDistribution :null,
    DistrictwiseProject:null,
    DistrictWiseStatus :[],
    ProjectOverdue:null,
      loading: false,
    error: null,
    
 }
 
export const getStatusDistribution = createAsyncThunk(
    'report/StatusDistribution',
    async (_,{rejectWithValue})=>{
        try {
            const userId = localStorage.getItem("userid");
            const url =`/api/v1/users/${userId}/report/projectstatus`
            const response = await api.getEvents(url)
            return response.data;
  
        } catch (error) {
          if (axios.isAxiosError(error)) {
            return rejectWithValue(error.response?.data || "Customer fetching failed");
          }
          return rejectWithValue("An unexpected error occurred.");
    
    
        }
    }
)

export const getDistrictwiseStatus = createAsyncThunk(
    'report/DistrictwiseStatus',
    async (district:string,{rejectWithValue})=>{
        try {
            const userId = localStorage.getItem("userid");
            const url =`/api/v1/users/${userId}/report/projectdistrictstatus/${district}`
            const response = await api.getEvents(url)
            return response.data;
  
        } catch (error) {
          if (axios.isAxiosError(error)) {
            return rejectWithValue(error.response?.data || "Customer fetching failed");
          }
          return rejectWithValue("An unexpected error occurred.");
    
    
        }
    }
)


export const getProjectOverdue = createAsyncThunk(
    'report/ProjectOverdue',
    async (district:string,{rejectWithValue})=>{
        try {
            const userId = localStorage.getItem("userid");
            const url =`/api/v1/users/${userId}/report/overdue/${district}`
            const response = await api.getEvents(url)
            return response.data;
  
        } catch (error) {
          if (axios.isAxiosError(error)) {
            return rejectWithValue(error.response?.data || "Customer fetching failed");
          }
          return rejectWithValue("An unexpected error occurred.");
    
    
        }
    }
)


export const getDistrictwiseProject = createAsyncThunk(
    'report/DistrictwiseProject',
    async (_,{rejectWithValue})=>{
        try {
            const userId = localStorage.getItem("userid");
            const url =`/api/v1/users/${userId}/report/projectdistrict`
            const response = await api.getEvents(url)
            return response.data;
  
        } catch (error) {
          if (axios.isAxiosError(error)) {
            return rejectWithValue(error.response?.data || "Customer fetching failed");
          }
          return rejectWithValue("An unexpected error occurred.");
    
    
        }
    }
)

export const getURNCompltionreport = createAsyncThunk(
    'report/urncompletiion',
    async (month:string,{rejectWithValue})=>{
        try {
            const userId = localStorage.getItem("userid");
            const url =`/api/v1/users/${userId}/reports/urn?duration=${month}`
            const response = await api.getEvents(url)
            return response.data;
  
        } catch (error) {
          if (axios.isAxiosError(error)) {
            return rejectWithValue(error.response?.data || "Customer fetching failed");
          }
          return rejectWithValue("An unexpected error occurred.");
    
    
        }
    }
)
export const getURNstaff = createAsyncThunk(
    'report/urncompletiionStaff',
    async (month:string,{rejectWithValue})=>{
        try {
            const userId = localStorage.getItem("userid");
            const url =`/api/v1/users/${userId}/reports/urnusers?duration=${month}`
            const response = await api.getEvents(url)
            return response.data;
  
        } catch (error) {
          if (axios.isAxiosError(error)) {
            return rejectWithValue(error.response?.data || "Customer fetching failed");
          }
          return rejectWithValue("An unexpected error occurred.");
    
    
        }
    }
)

 const Reports = createSlice({
    name:'report',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
        .addCase(getStatusDistribution.pending,(state)=>{
            state.loading =true
        })
        .addCase(getStatusDistribution.fulfilled,(state,action)=>{
            state.StatusDistribution = action.payload.message
            state.loading = false
            state.error = null
        })
        .addCase(getStatusDistribution.rejected,(state,action)=>{
            state.loading =false
            state.error = action.payload as string || "Failed to fetch status distribution data";
        })
         .addCase(getDistrictwiseProject.pending,(state)=>{
            state.loading =true
        })
        .addCase(getDistrictwiseProject.fulfilled,(state,action)=>{
            state.DistrictwiseProject = action.payload.message
            state.loading = false
            state.error = null
        })
        .addCase(getDistrictwiseProject.rejected,(state,action)=>{
            state.loading =false
            state.error = action.payload as string || "Failed to fetch status distribution data";
        })
          .addCase(getDistrictwiseStatus.pending,(state)=>{
            state.loading =true
        })
        .addCase(getDistrictwiseStatus.fulfilled,(state,action)=>{
            state.DistrictWiseStatus = action.payload.message
            state.loading = false
            state.error = null
        })
        .addCase(getDistrictwiseStatus.rejected,(state,action)=>{
            state.loading =false
            state.error = action.payload as string || "Failed to fetch status distribution data";
        })
         .addCase(getProjectOverdue.pending,(state)=>{
            state.loading =true
        })
        .addCase(getProjectOverdue.fulfilled,(state,action)=>{
            state.ProjectOverdue = action.payload.message?.overdue_projects
            state.loading = false
            state.error = null
        })
        .addCase(getProjectOverdue.rejected,(state,action)=>{
            state.loading =false
            state.error = action.payload as string || "Failed to fetch status distribution data";
        })
       
    }
 })


 export default Reports.reducer