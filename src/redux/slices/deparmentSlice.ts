import { createSlice, PayloadAction ,createAsyncThunk} from '@reduxjs/toolkit';
import { Department ,Manager, Regions} from '@/types/department'
import { departmentsData } from '@/data/mockDepartmentDat'

import { api } from '@/services/EventServices';
import axios from 'axios';
import { string } from 'zod';
import { Role } from '@/types/role';
import { RootState } from '../store';
// import { decryptData } from '@/components/CrptoJs';

interface DepartmentsState {
  departments: Department[];
  manager:Manager[];
  regions:Regions[];
  selectedDepartment: Department | null;
  roles: Role[];
  hierarchy:Role[];
  externalRoles: Role[];
  internalRoles: Role[];
  accessControl:Role[]
  selectedRole: Role | null;
  loading: boolean;
  error: string | null;
}

const initialState: DepartmentsState = {
  departments: [],
  manager:[],
  regions:[],
  selectedDepartment: null,
  roles:[],
  hierarchy:[],
  externalRoles:[],
  internalRoles:[],
  accessControl:[],
  selectedRole: null,
  loading: false,
  error: null,
};





// let user: User | null = null;

// if(localStorage.getItem('user'))
  
//   { user =JSON.parse( decryptData (localStorage.getItem('user')) )

//   }


// ////console.log(user,"from department slice");


export const getDepartment = createAsyncThunk(
    "department/depatments",
    async (
    ) => {
      try {
        const userid = localStorage.getItem("userid")
        const url =  `/api/v1/users/${userid}/departments/active`
        const response = await api.getEvents(url);
        const departmentData = response.data;
        return departmentData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return error|| "Department fetching failed";
        }
        return "An unexpected error occurred.";
      }
    }
  );

  export const updateRole = createAsyncThunk(
    "role/update",
    async ({roleId,data}:{roleId:string,data:{"reports_to":number}},{rejectWithValue}
    ) => {
      try {
        const userid = localStorage.getItem("userid")
        const url =  `/api/v1/users/${userid}/role/${roleId}`
        const response = await api.patchEvent(url,data);
        const roleData = response.data;
        return roleData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Role updation failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

   export const updateDepartmentData = createAsyncThunk(
    "department/update",
    async ({Id,data}:{Id:string,data:any},{rejectWithValue}
    ) => {
      try {
        const userid = localStorage.getItem("userid")
        const url =  `/api/v1/users/${userid}/departments/${Id}`
        const response = await api.patchEvent(url,data,{headers:{'Content-Type': 'multipart/form-data'}});
        const roleData = response.data;
        return roleData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Role updation failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  
  export const CreateDepartment = createAsyncThunk(
    "department/create",
    async (
      department: FormData,
      { getState, rejectWithValue }
    ) => {
      try {
        const state = getState() as RootState;
        const userid = localStorage.getItem("userid")
        const url =  `/api/v1/users/${userid}/departments`
        const response = await api.postEvents(url, department, { headers: { 'Content-Type': 'multipart/form-data' } });
        const NewdepartmentData = response.data;
        return NewdepartmentData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "department creation failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );


  
  export const DepartmentById = createAsyncThunk(
    "department/departmentbyid",
    async (id:number,{ rejectWithValue }) => {
      try {
        const url = `api/v1/departments/${id}`;
        const response = await api.getEvents(url);
        const updatedepartmentData = response.data;
        return updatedepartmentData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error|| "Department by id failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );

  export const deleteDepartmentById = createAsyncThunk(
    "department/delete",
    async (id:number,{ rejectWithValue }) => {
   
      try {
       ////console.log("id",id);
       const userid = localStorage.getItem("userid")
        const url =  `/api/v1/users/${userid}/departments/${id}`
        const response = await api.deleteEvents(url);
        const deleteDepartmentData = response.data;
        return deleteDepartmentData;
      } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        // Get the backend's error message
        return rejectWithValue(
          error?.response?.data?.error || "Department deletion failed"
        );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
    }
  );



  export const getRoles = createAsyncThunk(
    "roles/getRoles",
    async (
    ) => {
      try {
         const userid = localStorage.getItem("userid")
        const url =  `/api/v1/users/${userid}/role`
        const response = await api.getEvents(url);
        const roleData = response.data;
        return roleData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return error|| "roles fetching failed";
        }
        return "An unexpected error occurred.";
      }
    }
  );

   export const getRoleListByHierarchy = createAsyncThunk(
    "roles/ListByHierarchy",
    async (
    ) => {
      try {
                const userid = localStorage.getItem("userid")

        const url =  `/api/v1/users/${userid}/role/hierarchy`
        const response = await api.getEvents(url);
        const roleData = response.data;
        return roleData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return error|| "roles fetching failed";
        }
        return "An unexpected error occurred.";
      }
    }
  );

  export const CreateRoles = createAsyncThunk(
    
    "role/create",
    async (
      {role}: {role: {name: string; description: string; type: string; }},
      { rejectWithValue }
    ) => {
      try {
        const userId = localStorage.getItem("userid")
        ////console.log("User ID from localStorage:", userId);

        const url = `/api/v1/users/${userId}/role`;
        const response = await api.postEvents(url, role);
        return response.data;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Role creation failed");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );
  


  export const deleteRoleById = createAsyncThunk(
    "roles/delete",
    async (id:number,{ rejectWithValue }) => {
   
      try {
       ////console.log("id",id);
               const userId = localStorage.getItem("userid")

        const url =  `/api/v1/users/${userId}/role/${id}`
        const response = await api.deleteEvents(url);
        const deleteDepartmentData = response.data;
        return deleteDepartmentData;
      }catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        // Get the backend's error message
        return rejectWithValue(
          error?.response?.data?.error || "Role deletion failed"
        );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
    }
  );

  




  export const UpdateRoles = createAsyncThunk(
    "roles/update",
    async (
      {role,id,}: {id: number;role: {status:boolean }},
    ) => {
      try {
                const userId = localStorage.getItem("userid")

        const url =  `/api/v1/users/${userId}/role/${id}`
        const response = await api.patchEvent(url,role);
        const updateroleData = response.data;
        return updateroleData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return error|| "roles fetching failed";
        }
        return "An unexpected error occurred.";
      }
    }
  );



  export const getRoleExternalAndInternal = createAsyncThunk(
    "roles/getRolesExternalAndInternal",
    async (type:string,{rejectWithValue}) => {
      try {
                const userId = localStorage.getItem("userid")

        ////console.log('reached get roles');
        const url =  `/api/v1/users/${userId}/role/type/${type}`
        const response = await api.getEvents(url);
        const roleData = response.data;
        ////console.log('role ex/in data',roleData);
        return {data :roleData,type:type};
      }catch (error) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data );
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  )
  export const ListOfManager = createAsyncThunk(
    "roles/manager",
    async (managerid: number, { rejectWithValue }) => {
        if (managerid <= 0) {
            return rejectWithValue("Invalid manager ID");
        }
        try {
                const userId = localStorage.getItem("userid");

            ////console.log("Fetching manager data for ID:", managerid);
            const url = `/api/v1/users/${userId}/managers/${managerid}`;
            const response = await api.getEvents(url);
            return response.data;
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                return rejectWithValue(error || "Failed to fetch manager data");
            }
            return rejectWithValue("An unexpected error occurred.");
        }
    }
);

  export const ListAllRegions = createAsyncThunk(
    "roles/regions",
    async (_, { rejectWithValue }) => {
      try {
              const userId = localStorage.getItem("userid");

        const url = `/api/v1/users/${userId}/regions`;
        const response = await api.getEvents(url);
        const ListOfZoneData = response.data;
        return ListOfZoneData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          const errorMessage = error.response?.data?.message || error.message || "Role type creation failed";
          return rejectWithValue(errorMessage);
        }
        return rejectWithValue("An unexpected error occurred.");
      }
    }
  );


export const departmentsSlice = createSlice({
  name: 'departments',
  initialState,
  reducers: {
    setDepartments: (state, action: PayloadAction<Department[]>) => {
      state.departments = action.payload;
    },
    addDepartment: (state, action: PayloadAction<Department>) => {
      state.departments.push(action.payload);
    },
    updateDepartment: (state, action: PayloadAction<Department>) => {
      const index = state.departments.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.departments[index] = action.payload;
      }
      if (state.selectedDepartment?.id === action.payload.id) {
        state.selectedDepartment = action.payload;
      }
    },
    deleteDepartment: (state, action: PayloadAction<number>) => {
      state.departments = state.departments.filter(c => c.id !== action.payload);
      if (state.selectedDepartment?.id === action.payload) {
        state.selectedDepartment = null;
      }
    },
    selectDepartment: (state, action: PayloadAction<number>) => {
      state.selectedDepartment = state.departments.find(c => c.id === action.payload) || null;
    },
    clearSelectedDepartment: (state) => {
      state.selectedDepartment = null;
    },
    
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setRoles: (state, action: PayloadAction<Role[]>) => {
        state.roles = action.payload;
      },
  },



  extraReducers: (builder) => {
    builder
    .addCase(getDepartment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDepartment.fulfilled, (state, action) => {
        state.loading = false;
        state.departments =[...action.payload.message.departments];
        state.error = null;
        ////console.log("getDepartment",action.payload)
      })
      .addCase(getDepartment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(CreateDepartment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreateDepartment.fulfilled, (state, action) => {
        state.loading = false;
        // state.departments = [...action.payload.message.departments];

        state.error = null;
      })
      .addCase(CreateDepartment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRole.fulfilled, (state, action) => {
        state.loading = false;

        state.error = null;
      })
      .addCase(updateRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(DepartmentById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(DepartmentById.fulfilled, (state, action) => {
        state.loading = false;
        state.departments =[...action.payload.message.departments];
        state.error = null;
      })
      .addCase(DepartmentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(deleteDepartmentById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDepartmentById.fulfilled, (state, action) => {
        state.loading = false;
        state.departments =action.payload.message;
        state.error = null;
      })
      .addCase(deleteDepartmentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })



      .addCase(getRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRoles.fulfilled, (state, action) => {
        state.loading = false;
        state.roles =action.payload.message.roles;
        state.error = null;
      })
      .addCase(getRoles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

       .addCase(getRoleListByHierarchy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRoleListByHierarchy.fulfilled, (state, action) => {
        state.loading = false;
        state.hierarchy =action.payload.data;
        state.error = null;
      })
      .addCase(getRoleListByHierarchy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
    
      .addCase(CreateRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreateRoles.fulfilled, (state, action) => {
        state.loading = false;
        // state.roles =action.payload.message;
        state.error = null;
      })
      .addCase(CreateRoles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      .addCase(deleteRoleById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRoleById.fulfilled, (state, action) => {
        state.loading = false;
        // state.departments =action.payload.message;
        state.error = null;
      })
      .addCase(deleteRoleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })


      .addCase(UpdateRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(UpdateRoles.fulfilled, (state, action) => {
        state.loading = false;
        state.roles =[...action.payload.message];
        state.error = null;
      })
      .addCase(UpdateRoles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getRoleExternalAndInternal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRoleExternalAndInternal.fulfilled, (state, action) => {
        state.loading = false;
        if(action.payload.type === 'external'){
          state.externalRoles =action.payload.data.message;
        }else{
          state.internalRoles =action.payload.data.message;
        }
        state.error = null;
      })
      .addCase(getRoleExternalAndInternal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(ListOfManager.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(ListOfManager.fulfilled, (state, action) => {
        state.loading = false;
        state.manager =action.payload.message;
        state.error = null;
      })
      .addCase(ListOfManager.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(ListAllRegions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(ListAllRegions.fulfilled, (state, action) => {
        state.loading = false;
        state.regions =action.payload.message;
        state.error = null;
      })
      .addCase(ListAllRegions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
  },
});
export const {
 setDepartments,
 updateDepartment,
 selectDepartment,
 clearSelectedDepartment,
 deleteDepartment,
  setLoading,
  setError
} = departmentsSlice.actions;
export default departmentsSlice.reducer;