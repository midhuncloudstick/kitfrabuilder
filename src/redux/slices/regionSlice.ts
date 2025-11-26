import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { RootState } from "../store";
import { api } from '@/services/EventServices';
import axios from 'axios';
import { User } from '@/types/user';
import { get } from 'http';

export interface district {
  districtID: number;
  districtName: string;
  district_coordinates: string;
}

export interface Region {
  district_count: number;
  districts: district[];
  regionID?: number;
  regionName: string;
  regionalHead:User;
  regionalHeadId?: number;

}

export interface DistrictByRegion {
  districts: district[];
  region_id?: number;
  region_name: string;

}




interface RegionalState {
    districts: district[];
    districtByRegion:DistrictByRegion;
    regions: Region[];
    regionalHeads:User[];
    loading:boolean;
    error: string | null;
}

const initialState: RegionalState = {
    districts: [],
    districtByRegion:null,
    regions: [],
    regionalHeads:[],
    loading: false,
  error: null,
};

export const getDistricts = createAsyncThunk(
    "region/disctrict",
    async (
       _,
      { getState, rejectWithValue }
    ) => {
  
      try {
       
        ////console.log("reached get district");
  
      
        const userid = localStorage.getItem("userid")

        const url = `/api/v1/users/${userid}/regions/districts`
  
        const response = await api.getEvents(url);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Customer fetching failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  export const getRegionalHeads = createAsyncThunk(
    "region/RegionalHeads",
    async (
       _,
      { getState, rejectWithValue }
    ) => {
  
      try {
                const userId = localStorage.getItem("userid")

        const url = `/api/v1/users/${userId}/regionalhead`
  
        const response = await api.getEvents(url);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Regional Head List fetching failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );
  
  export const getRegions = createAsyncThunk(
    "region/get",
    async (
       _,
      { getState, rejectWithValue }
    ) => {
  
      try {
             const userid = localStorage.getItem("userid")

        const url = `/api/v1/users/${userid}/regions/all`
  
        const response = await api.getEvents(url);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Regions List fetching failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  export const createRegion = createAsyncThunk(
    "region/create",
    async (
       {regionName}: {regionName:string},
      { getState, rejectWithValue }
    ) => {
  
      try {

        const data={
          regionName:regionName,
        }
       const userid = localStorage.getItem("userid")
        const url = `/api/v1/users/${userid}/regions`
  
        const response = await api.postEvents(url,data);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Region Creation failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  export const RemoveDistrict = createAsyncThunk(
    "region/RemoveDistrict",
    async (
       updatedData: {
        region_id: number,
        district_ids: number[]
      }[],
      { getState, rejectWithValue }
    ) => {
  
      try {

        
       const userid = localStorage.getItem("userid")
        const url = `/api/v1/users/${userid}/regions`
   
        const response = await api.patchEvent(url,updatedData);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "District Deletion failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

    export const RemoveRegionHead = createAsyncThunk(
    "region/RemoveRegionHead",
    async (
       region_id: number,
      { getState, rejectWithValue }
    ) => {
  
      try {

        
       const userId = localStorage.getItem("userid");
        const url = `/api/v1/users/${userId}/regions/${region_id}/remove`
   
        const response = await api.patchEvent(url,{});
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "District Deletion failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  export const RemoveRegion = createAsyncThunk(
    "region/RemoveRegion",
    async (
        region_id: number,
      { getState, rejectWithValue }
    ) => {
  
      try {

        
             const userid = localStorage.getItem("userid")

        const url = `/api/v1/users/${userid}/regions/${region_id}`
   
        const response = await api.deleteEvents(url);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Region Deletion failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  export const UpdateRegion = createAsyncThunk(
    "region/update",
    async (
       updatedData: {
        region_id: number,
        district_ids: number[]
      }[],
      { getState, rejectWithValue }
    ) => {
  
      try {

        const userid = localStorage.getItem("userid")
       
        const url = `/api/v1/users/${userid}/regions`
   
        const response = await api.patchEvent(url,updatedData);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Saving Changes failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  export const getDistrictsByRegion = createAsyncThunk(
    "region/disctrictByRegion",
    async (
       region_id:string,
      { getState, rejectWithValue }
    ) => {
  
      try {
       
        ////console.log("reached get district");
  
            const userid = localStorage.getItem("userid")

  
        const url = `/api/v1/users/${userid}/regions/${region_id}/districts`
  
        const response = await api.getEvents(url);
        return response.data; // Return customer data
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Customer fetching failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );




const RegionSlice = createSlice({
  name: "regions",
  initialState,
  reducers: {
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDistricts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDistricts.fulfilled, (state, action) => {
        state.loading = false;
        state.districts = action.payload.message;
        state.error = null;
      })
      .addCase(getDistricts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getRegionalHeads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRegionalHeads.fulfilled, (state, action) => {
        state.loading = false;
        state.regionalHeads = action.payload.message;
        state.error = null;
      })
      .addCase(getRegionalHeads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getRegions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRegions.fulfilled, (state, action) => {
        state.loading = false;
        state.regions = action.payload.message;
        state.error = null;
      })
      .addCase(getRegions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createRegion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRegion.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(createRegion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(RemoveDistrict.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(RemoveDistrict.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(RemoveDistrict.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(UpdateRegion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(UpdateRegion.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(UpdateRegion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(RemoveRegion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(RemoveRegion.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(RemoveRegion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
        .addCase(getDistrictsByRegion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDistrictsByRegion.fulfilled, (state, action) => {
        state.loading = false;
        state.districtByRegion = action.payload.message
        state.error = null;
      })
      .addCase(getDistrictsByRegion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
  }
});

export default RegionSlice  .reducer;
