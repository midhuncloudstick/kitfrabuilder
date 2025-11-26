import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { api } from "@/services/EventServices";
import axios from "axios";
import { User } from "@/types/user";
import { error } from "console";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}



interface UserState{
  loading?:boolean;
  error?:string|null;
  staffs:User[];
  user:User[];
  selectedUser:User;
  selcteduserloading:boolean
}

const initialState:UserState = {
  loading:false,
  error:null,
  user:null,
  selectedUser:null,
  selcteduserloading:false,
  staffs:[],
}



export const CreateUser = createAsyncThunk(
  "user/create",
  async (
    user: FormData,
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootState;
      
      const userid = localStorage.getItem('userid')
      const url = `/api/v1/users/${userid}`
      const response = await api.postEvents(url, user, { headers: { 'Content-Type': 'multipart/form-data' } });
      const NewuserData = response.data;
      return NewuserData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data || "user creation failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);
export const getUser = createAsyncThunk(
  "user/getUser",
  async (
  ) => {
    try {
      const userId = localStorage.getItem("userid")
      const url =  `/api/v1/users/${userId}?user_id=${userId}`
      const response = await api.getEvents(url);
      const userData = response.data;
      return userData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| "user fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const getAllStaffs = createAsyncThunk(
  "user/staffs",
  async ({
    projectid,
    page,
    limit,
    search,
  }: { projectid: string; page?: number; limit?: number; search?: string },
  { rejectWithValue }
) => {
  try {
    const userId = localStorage.getItem("userid")
    const baseUrl = `/api/v1/users/${userId}/projects/${projectid}/staff/list`;
    const queryParams = new URLSearchParams();

    if (page) queryParams.append("page", page.toString());
    if (limit) queryParams.append("limit", limit.toString());
    if (search !== undefined && search !== null && search !== "") queryParams.append("search", String(search));
    
    const url = `${baseUrl}?${queryParams.toString()}`;

      const response = await api.getEvents(url);
      return response.data;
      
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


// export const Createusr = createAsyncThunk(
//   "user/createuser",
//   async (
//   ) => {
//     try {
//       const url =  "/api/v1/users"
//       const response = await api.getEvents(url);
//       const usergetData = response.data;
//       return usergetData;
//     } catch (error: unknown) {
//       if (axios.isAxiosError(error)) {
//         return error|| "user fetching failed";
//       }
//       return "An unexpected error occurred.";
//     }
//   }
// );


export const updateUserById =createAsyncThunk(
  "user/updateuser",
  async ({user,userid}:{user:FormData,userid:string},{rejectWithValue})=>{
    try {
      ////console.log("id",userid)
      ////console.log("user",user)
            const loggeduserId = localStorage.getItem("userid");

      const url =`/api/v1/users/${loggeduserId}/admin/${userid}`
      const response = await api.patchEvent(url,user,{headers:{'Content-Type': 'multipart/form-data'}})
      return response.data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const updateProfileById =createAsyncThunk(
  "user/updateuser",
  async ({user,userid}:{user:FormData,userid:string},{rejectWithValue})=>{
    try {
      ////console.log("id",userid)
      ////console.log("user",user)
      const url =`/api/v1/users/update/${userid}`
      const response = await api.patchEvent(url,user,{headers:{'Content-Type': 'multipart/form-data'}})
      return response.data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const VerifyUserById =createAsyncThunk(
  "user/verifyUser",
  async (userid:string,{rejectWithValue})=>{
    try {
      ////console.log("id",userid)
                  const loggeduserId = localStorage.getItem("userid");

      const url =`/api/v1/users/${loggeduserId}/confirm/${userid}`
      const response = await api.postEvents(url,{})
      return response.data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)
export const updateUserprofileimageById =createAsyncThunk(
  "user/updateuserprofile",
  async ({user,userid}:{user:FormData,userid:string},{rejectWithValue})=>{
    try {
                  const loggeduserId = localStorage.getItem("userid");

      const url =`/api/v1/users/update/${userid}`
      const response = await api.patchEvent(url,user,{headers:{'Content-Type': 'multipart/form-data'}})
      return response.data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const RemoveUserprofileimageById =createAsyncThunk(
  "user/removeuserprofile",
  async (_,{rejectWithValue})=>{
    try {
      const userid = localStorage.getItem('userid')
      const url =`/api/v1/users/${userid}/image/${userid}`
      const response = await api.deleteEvents(url)
      return response.data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const deleteUser =createAsyncThunk(
  "user/delete",
  async (userid:string,{rejectWithValue})=>{
    try {
                  const loggeduserId = localStorage.getItem("userid");

      const url =`/api/v1/users/${loggeduserId}/delete/${userid}`
      const response = await api.deleteEvents(url)
      return response.data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)








const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    
  },

  extraReducers: (builder) => {
    builder
    .addCase(getUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user =action.payload?.message?.users;
        state.error = null;
      })
      .addCase(getUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(CreateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreateUser.fulfilled, (state, action) => {
        state.loading = false;
        
        state.error = null;
      })
      .addCase(CreateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateUserById.pending,(state)=>{
        state.loading =true
       })
       .addCase(updateUserById.fulfilled,(state,action)=>{
        state.loading =false
       })
       .addCase(updateUserById.rejected,(state,action)=>{
        state.loading =false
       })
  
       .addCase(updateUserprofileimageById.pending,(state)=>{
        state.loading =true
       })
       .addCase(updateUserprofileimageById.fulfilled,(state,action)=>{
        state.loading =false
       })
       .addCase(updateUserprofileimageById.rejected,(state,action)=>{
        state.loading =false
       })
       .addCase(deleteUser.pending,(state)=>{
        state.loading =true
       })
       .addCase(deleteUser.fulfilled,(state,action)=>{
        state.loading =false
       })
       .addCase(deleteUser.rejected,(state,action)=>{
        state.loading =false
       })
       .addCase(getAllStaffs.pending, (state) => {
        state.loading = true;
        state.staffs = [];
        state.error = null;
      })
      .addCase(getAllStaffs.fulfilled, (state, action) => {
        state.loading = false;
        state.staffs = action.payload?.data;
        state.error = null;
      })
      .addCase(getAllStaffs.rejected, (state, action) => {
        state.loading = false;
        
        state.error = action.payload as string;
      })

      
      
}
})
// export const { setUser, updateUser, clearUser } = userSlice.actions;
export default userSlice.reducer;
