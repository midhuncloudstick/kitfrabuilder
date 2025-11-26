import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { RootState } from "../store";
import { api } from '@/services/EventServices';
import axios from 'axios';



interface Agency {
   ID:number;
   name:string;

}

interface AgenciesState {
    agencies: Agency[];
    loading:boolean;
    error: string | null;
}

const initialState: AgenciesState = {
    agencies: [],
    loading: false,
  error: null,
};

export const CreatenewAgency = createAsyncThunk(
    "agency/create",
    async (
      data:{name:string},
      { getState, rejectWithValue }
    ) => {
  
      try {
        const state = getState() as RootState;
        // const userId = state.auth?.user?.ID
        ////console.log("reached create agency");
  
             const userId = localStorage.getItem("userid")

  
        const url = `api/v1/users/${userId}/fundingagency`
  
        const response = await api.postEvents(url,data);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Funding agency creation failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  export const getAllAgencies = createAsyncThunk(
    "agency/agencies",
    async (
      _,
      { getState, rejectWithValue }
    ) => {
  
      try {
        const state = getState() as RootState;
        // const userId = state.auth?.user?.ID
        ////console.log("reached create agency");
  
             const userId = localStorage.getItem("userid")

  
        const url = `api/v1/users/${userId}/fundingagency`
  
        const response = await api.getEvents(url);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Funding agency creationfetching failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );
  

const ProjectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
  },
  extraReducers: (builder) => {
    builder
      .addCase(CreatenewAgency.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreatenewAgency.fulfilled, (state, action) => {
        state.loading = false;
       
        state.error = null;
      })
      .addCase(CreatenewAgency.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getAllAgencies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllAgencies.fulfilled, (state, action) => {
        state.loading = false;
       state.agencies = action.payload?.data
        state.error = null;
      })
      .addCase(getAllAgencies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

  }
});

export default ProjectSlice.reducer;
