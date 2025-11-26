import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ApiClient,api } from '@/services/EventServices';
import axios from 'axios';
import { User } from '@/types/user';
import { decryptData, encryptData } from '@/components/Cryptojs';
import { boolean } from 'zod';


const permissionData = localStorage.getItem('permissions')


export interface PermissionDetails {
    id: number;
    name: string;
    description: string;
    status: boolean;
    moduleName: string;
    module: number;
  }
  
 export interface RolePermission {
    id: number;
    roleid: number;
    permissionid: number;
    permission: boolean;
    Permissions: PermissionDetails;
  }

export interface PermissionState{
    permissions: RolePermission[];
    rolePermissions: RolePermission[];
    loading: boolean;
    error: string | null;
  } 

const userData = localStorage.getItem('user')

const initialState: PermissionState = {
    permissions: [],
    rolePermissions: [],
    loading: false,
    error: null
};

if(permissionData){
  
  const decryptedpermission = decryptData(permissionData);
  const parsedpermission = JSON.parse(decryptedpermission);
  
  initialState.permissions = parsedpermission;

}



export const getPermissions = createAsyncThunk(
  "permissions/get",
  async (roleId:number, { rejectWithValue }) => {
    try {
        const userId = localStorage.getItem("userid")

        const url = `/api/v1/users/${userId}/rolepermission/users/${roleId}`
      const response = await api.getEvents(url);
      
      
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "permission fetching failed");
    }
  }
);

export const updateAllPermissions = createAsyncThunk(
  "permissions/updateAll",
  async ({roleId,permission}:{roleId:string;permission:boolean}, { rejectWithValue }) => {
    try {
              const userId = localStorage.getItem("userid")

        const url = `/api/v1/users/${userId}/rolepermission/${roleId}/set-all?permission=${permission}`
      const response = await api.patchEvent(url,{});
      
      
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "permission fetching failed");
    }
  }
);



export const getRolePermissions = createAsyncThunk(
  "permissions/getroleWise",
  async (roleId:number, { rejectWithValue }) => {
    try {
        const userId = localStorage.getItem("userid")

        const url = `/api/v1/users/${userId}/rolepermission/${roleId}`
      const response = await api.getEvents(url);
      
      
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "permission fetching failed");
    }
  }
);


export const ChangePermissions = createAsyncThunk(
  "permissions/change",
  async ({roleId,data}:{roleId:number;data:{permission_id:number,permission:boolean}[]}, { rejectWithValue }) => {
    try {
        const userId = localStorage.getItem("userid")

        const url = `/api/v1/users/${userId}/rolepermission/${roleId}`
      const response = await api.patchEvent(url,data);
      
      
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "permission fetching failed");
    }
  }
);




  const permissionSlice = createSlice({
    name:'permission',
    initialState,
    reducers: {},
    extraReducers:(builder)=>{
      builder      
      .addCase(getPermissions.pending,(state)=>{
        state.loading = true
       })
       .addCase(getPermissions.fulfilled,(state,action)=>{
        localStorage.setItem('permissions', encryptData( JSON.stringify(action.payload.message)) )    
         state.permissions = action.payload?.message
         state.loading =false
         state.error=null  
       })
       .addCase(getPermissions.rejected,(state,action)=>{  
         state.loading=false
         
         state.error=action.payload as string
       })
        .addCase(getRolePermissions.pending,(state)=>{
          state.loading = true
        })
        .addCase(getRolePermissions.fulfilled,(state,action)=>{
          state.rolePermissions = action.payload?.message
          state.loading =false
          state.error=null  
        })
        .addCase(getRolePermissions.rejected,(state,action)=>{  
          state.loading=false
          
          state.error=action.payload as string
        })
         .addCase(ChangePermissions.pending,(state)=>{
          state.loading = true
        })
        .addCase(ChangePermissions.fulfilled,(state,action)=>{
          state.loading =false
          state.error=null  
        })
        .addCase(ChangePermissions.rejected,(state,action)=>{  
          state.loading=false
          
          state.error=action.payload as string
        })
     
    }
  })



export const { 
  

} = permissionSlice.actions;


export default permissionSlice.reducer;

