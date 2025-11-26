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

interface GalleryState {
  gallery: UpdateGroup[];
  loading: boolean;
  createLoading: boolean;
  error: string | null;
  currentPage:number,
  totalPage:number,
}

export interface UpdateItem {
  file_name: string;
  file_path: string;
  file_type: string;
  CreatedAt: string; // ISO 8601 datetime string
}

export interface UpdateGroup {
  date: string; // e.g., "2025-06-03"
  updates: UpdateItem[];
}

const initialState: GalleryState = {
  gallery: [],
  loading: false,
  createLoading: false,
  error: null,
  currentPage:1,
  totalPage:1,
};



export const GetUpdateGallery = createAsyncThunk(
  "gallery/get",
  async (
    {
      projectid,
      page,
      limit
    }: { projectid: string; page?: number; limit?: number},
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid")
      const baseUrl = `/api/v1/users/${userId}/projects/${projectid}/all-updatefiles`;
      const queryParams = new URLSearchParams();

      if (page) queryParams.append("page", page.toString());
      if (limit) queryParams.append("limit", limit.toString());
      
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



const gallerySlice = createSlice({
  name: "gallery",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(GetUpdateGallery.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(GetUpdateGallery.fulfilled, (state, action) => {
        state.loading = false;
        state.gallery = action.payload.data;
        state.currentPage = action.payload.page
        state.totalPage = action.payload.total_pages
      })
      .addCase(GetUpdateGallery.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
     
  },
});

export default gallerySlice.reducer;
