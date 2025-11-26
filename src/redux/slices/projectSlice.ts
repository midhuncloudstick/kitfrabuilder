import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { api } from "@/services/EventServices";
import axios from "axios";
import { number, string } from "zod";
import { ProjectUpdates } from "@/types/projects";
import { Milestone, Task } from "@/samples/SampleDatas";
import { Project, ProjectWrapper } from "@/types/project";
import { toast } from "sonner";
import { User } from "@/types/user";
import { projectHistory } from "@/types/projects"
// import { decryptData } from '@/components/CrptoJs';

export interface Contractor {
  ID?: number;
  CreatedAt?: string;
  UpdatedAt?: string;
  DeletedAt?: string | null;
  firstname?: string;
  lastname?: string;
  username: string;
  email?: string;
  phone_number?: string;
  password?: string;
  role_id?: number;
  department_id?: number | null;
  region?: string;
  is_active?: boolean;
  purpose?: string;
  user_type?: string;
  profile_image?: string;
  is_admin_verified?: boolean;
  join_date?: string;
  employee_id?: string;
  date_of_birth?: string;
  blood_group?: string;
  gender?: string;
  marital_status?: string;
  pin?: string;
  personal_email?: string;
  personal_phone_number?: string;
}


// interface Project {
//   ID?: number;
//   CreatedAt?: string;
//   UpdatedAt?: string;
//   DeletedAt?: string | null;
//   name: string;
//   description?: string;
//   status?: string;
//   priority?: string;
//   startDate?: string | null;
//   endDate?: string | null;
//   fundAllocation?: string;
//   fundingAgency?: string;
//   contractorID?: number | string | null;
//   siteEngineerIDs?: number[] | null;
//   siteEngineers?: Contractor[]; // Optional: if used
//   country?: string;
//   state?: string;
//   city?: string;
//   postalCode?: string;
//   address?: string;
//   longitude?: string;
//   latitude?: string;
//   projectThumbnail?: string | null;
//   isActive?: boolean;
//   expectedCompletion?: string;
//   timeAllocated?: string;
//   regionalHeadID?: number | null;
//   district?: string;
//   districtID?: number;
//   totalFundAllocation: string;
//   totalSpend: string;
//   fundRemaining: string;
//   projectFiles?: any[]; // Consider typing this better
//   milestones?: any;     // Replace 'any' with Milestone[] or a defined interface if known
//   tasks?: any;          // Replace 'any' with Task[] or a defined interface if known
//   contractor?: Contractor;
//   projectProgress?: string;
// }

interface savedProjectData {
  project: Project | null;
}
interface projectDetails {
  projects: Project | null;
}
interface savedMilestone {
  milestones: Milestone[] | null;
}

interface savedTasks {
  tasks: Task[] | null;
}

export interface ProjectFile {
  ID: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: string | null;
  projectID: number;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: string;
  fileStatus?: string;
  is_approved?: string;
}
interface Affected {
  message: string;
  tasks: string[];
  milestones: string[]
}

interface ProjectState {
  drafted?: Project | null;
  projects: { Completed?: ProjectWrapper[], Draft?: ProjectWrapper[], InProgress?: ProjectWrapper[], OnHold?: ProjectWrapper[], Trash?: ProjectWrapper[] };
  projectsByStatus: Project[];
  projectsBydistrict: { Completed?: ProjectWrapper[], Draft?: ProjectWrapper[], InProgress?: ProjectWrapper[], OnHold?: ProjectWrapper[], Trash?: ProjectWrapper[] };

  loading: boolean;
  page?: number;
  limit?: number;
  total_pages?: number;
  error: string | null;
  savedProject: savedProjectData | null;
  savedMilestone: savedMilestone | null;
  savedTask: savedTasks | null;
  projectFiles?: File[] | null;
  TaskFiles?: File[] | null;
  previewprojectFiles?: any[] | null;
  previewTaskFiles?: any[] | null;
  FieldEngineer?: Contractor[] | null;
  contractors?: Contractor[] | null;
  assignees: Contractor[];
  formData: FormData | null;
  projectUpdates?: any[];
  projectshistory?: projectHistory[] | null;
  updates?: any[];
  projectData: projectDetails | null;
  taskhistory: taskHistory[] | null;
  taskupdates?: any[];
  ProjectDetial: Project | null;
  staffs: User[];
  backendProjectfiles?: ProjectFile[] | [];
  AffectedStart: Affected | null;
  AffectedEnd: Affected | null;

}



// interface projectHistory {
//   message: any[];  
//   success: boolean;
//   id?: string;
//   Taskname?: string;
//   createdAt?: string;
//   author?: {
//     name: string;
//     avatar?: string;
//   };
// }
interface taskHistory {
  ID: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt: string | null;
  project_id: number;
  task_id: number;
  user_id: number;
  action: string;
  field_name: string;
  old_value: string;
  new_value: string;
}
const initialState: ProjectState = {
  projects: { Completed: [], Draft: [], InProgress: [], OnHold: [] },
  projectsBydistrict: { Completed: [], Draft: [], InProgress: [], OnHold: [] },
  projectsByStatus: [],
  loading: false,
  error: null,
  AffectedStart: null,
  AffectedEnd: null,
  savedProject: null,
  savedMilestone: null,
  savedTask: null,
  projectFiles: null,
  TaskFiles: null,
  previewprojectFiles: null,
  previewTaskFiles: null,
  contractors: [],
  FieldEngineer: [],
  assignees: [],
  formData: null,
  drafted: null,
  projectUpdates: [],
  projectshistory: [],
  updates: [],
  ProjectDetial: null,
  projectData: null,
  taskhistory: [],
  taskupdates: [],
  staffs: [],
  backendProjectfiles: [],
  page: 1,
  limit: 5,
  total_pages: 1,
};

export const CreatenewProject = createAsyncThunk(
  "projects/create",
  async (formData: FormData, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const userId = localStorage.getItem("userid");
      ////console.log("reached get customers");

      // Construct URL based on optional parameters
      // const url = page && search && limit
      //   ? `api/v1/users/${userId}/customers?page=${page}&limit=${limit}&search=${search}`
      //   : page && limit
      //     ? `/api/v1/users/${userId}/customers?page=${page}&limit=${limit}`
      //     : page
      //       ? `/api/v1/users/${userId}/customers?page=${page}&limit=10`
      //       : `/api/v1/users/${userId}/customers`;

      const url = `api/v1/users/${userId}/projects`;

      const response = await api.postEvents(url, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data; // Return customer data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data || "Customer fetching failed"
        );
      }
      return rejectWithValue("An unexpected error occurred.");
      //   { user =JSON.parse( decryptData (localStorage.getItem('user')) )

      //   }

      // ////console.log(user,"from department slice");
    }
  }
);

export const getProjectAffectingStart = createAsyncThunk(
  "projects/getAffectingStart",
  async ({ projectId, date }: { projectId: string; date: string }, { rejectWithValue }) => {
    try {
      ////console.log("reached get projects");
      const userid = localStorage.getItem("userid")
      const url = `api/v1/users/${userid}/projects/${projectId}/start-date?start_date=${date}`
      const response = await api.getEvents(url);
      ////console.log('failed');
      ////console.log("response data",response.data);
      return response.data;
    } catch (error) {
      ////console.log("error",error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const getProjectAffectingEnd = createAsyncThunk(
  "projects/getAffectingEnd",
  async ({ projectId, date }: { projectId: string; date: string }, { rejectWithValue }) => {
    try {
      ////console.log("reached get projects");
      const userid = localStorage.getItem("userid")
      const url = `api/v1/users/${userid}/projects/${projectId}/end-date?end_date=${date}`
      const response = await api.getEvents(url);
      ////console.log('failed');
      ////console.log("response data",response.data);
      return response.data;
    } catch (error) {
      ////console.log("error",error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const getProjects = createAsyncThunk(
  "projects/get",
  async (_, { rejectWithValue }) => {
    try {
      ////console.log("reached get projects");
      const userid = localStorage.getItem("userid")
      const url = `api/v1/users/${userid}/projects/`
      const response = await api.getEvents(url);
      ////console.log('failed');
      ////console.log("response data",response.data);
      return response.data;
    } catch (error) {
      ////console.log("error",error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const getProjectsByStatus = createAsyncThunk(
  "projects/getByStatus",
  async (status: string, { rejectWithValue }) => {
    try {
      ////console.log("reached get projects");
      const userid = localStorage.getItem("userid")
      const url = `api/v1/users/${userid}/report/status?status=${status}`
      const response = await api.getEvents(url);
      ////console.log('failed');
      ////console.log("response data",response.data);
      return response.data;
    } catch (error) {
      ////console.log("error",error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)
export const getProjectsDistrict = createAsyncThunk(
  "projects/getBydistrict",
  async (district: string, { rejectWithValue }) => {
    try {
      ////console.log("reached get projects");
      const userid = localStorage.getItem("userid")
      const url = `api/v1/users/${userid}/report/district?district=${district}`
      const response = await api.getEvents(url);
      ////console.log('failed');
      ////console.log("response data",response.data);
      return response.data;
    } catch (error) {
      ////console.log("error",error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)


export const ImportProjects = createAsyncThunk(
  "projects/import",
  async ({data,param}:{data: FormData,param?:string}, { rejectWithValue }) => {
    try {
      const userid = localStorage.getItem("userid")
       const baseUrl = `/api/v1/users/${userid}/import/`;
      const queryParams = new URLSearchParams();

      if (param) queryParams.append("cost_value", param.toString());
      
      const url = queryParams.toString()?`${baseUrl}?${queryParams.toString()}`:`${baseUrl}`;


     //console.log("data",data);
      
      // const url = `api/v1/import/`
      const response = await api.postEvents(url,data, {headers:{"Content-Type": "multipart/form-data"}});
      ////console.log('failed');
      ////console.log("response data",response.data);
      console.log("response data",response);
      
      return response.data;
    } catch (error) {
      console.log("error 1",error);
      if (axios.isAxiosError(error)) {
        console.log("error",error);
        
        return rejectWithValue(error.response?.data.error);
      }
      console.log();
      
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const RestoreProjects = createAsyncThunk(
  "projects/Restore",
  async (
    projectid: string,
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/${projectid}/revert`;
      ////console.log("Calling API:", url);
      const response = await api.patchEvent(url, {});
      ////console.log("API response:", response.data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error in project Restore:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "failed to revert project");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const DeleteProjects = createAsyncThunk(
  "projects/delete",
  async (
    projectid: string,
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/${projectid}`;
      ////console.log("Calling API:", url);
      const response = await api.deleteEvents(url);
      ////console.log("API response:", response.data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error in project deletion:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project deletion failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

export const PermenentDeleteProjects = createAsyncThunk(
  "projects/permenentdelete",
  async (
    projectid: string,
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/${projectid}/delete`;
      ////console.log("Calling API:", url);
      const response = await api.deleteEvents(url);
      ////console.log("API response:", response.data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error in project deletion:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project deletion failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)


export const getProjectUpdate = createAsyncThunk(
  "project/getprojectupdate",
  async (
    { projectid }: { projectid: string },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/${projectid}/project-update`;
      ////console.log("Calling API:", url);
      const response = await api.getEvents(url);
      ////console.log("API response:", response.data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error in getProjectUpdate:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project by id failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const CreateProjectUpdate = createAsyncThunk(
  "project/createUpdate",
  async (
    {

      projectid,
      data
    }: {
      projectid: string;
      data: FormData;

    },
    { rejectWithValue }
  ) => {
    try {

      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/${projectid}/project-update`;
      const response = await api.postEvents(url, data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data;
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data || "Update creation failed"
        );
      }
    }
  }
);

export const DeleteProjectUpdate = createAsyncThunk(
  "project/deleteprojectupdate",
  async (
    { projectid, updateId }: { projectid: string; updateId: string },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/${projectid}/project-update/${updateId}`;
      ////console.log("Calling API:", url);
      const response = await api.deleteEvents(url);
      ////console.log("API response:", response.data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error in getProjectUpdate:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project by id failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);


export const saveProjectData = createAsyncThunk(
  "projects/saveproject",
  async (
    Projectdata: {
      data: any;
      files: File[];
      previewFiles: any;
      formData: FormData;
    },
    { getState, rejectWithValue }
  ) => {
    try {
      ////console.log("reached save project");
      return Projectdata; // Return customer data
    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const saveAsDraft = createAsyncThunk(
  "projects/saveAsDraft",
  async (formData: FormData, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const userId = localStorage.getItem("userid");
      ////console.log("reached get customers");

      const url = `api/v1/users/${userId}/projects`;

      const response = await api.postEvents(url, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data; // Return customer data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data || "Customer fetching failed"
        );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const updateProject = createAsyncThunk(
  "projects/updateProject",
  async (formData: FormData, { getState, rejectWithValue }) => {
    try {
      ////console.log("update project called");

      const state = getState() as RootState;
      const userId = localStorage.getItem("userid");
      const ProjectId = state.project?.drafted?.ID
      ////console.log("project id", ProjectId);

      ////console.log("reached get customers");

      if (!ProjectId) {
        return rejectWithValue("Project ID is not available.");
      }

      const url = `api/v1/users/${userId}/projects/${ProjectId}/update`;

      const response = await api.patchEvent(url, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data; // Return customer data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data || "Customer fetching failed"
        );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getProjecthistory = createAsyncThunk(
  "project/getprojecthistory",
  async (
    { projectid }: { projectid: number },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/${projectid}/project-history`;
      ////console.log("Calling API:", url);
      const response = await api.getEvents(url);
      ////console.log("API response:", response.data);
      return response.data;
    } catch (error: unknown) {
      console.error("Error in getProjecthistory:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error?.response?.data || "project history by id failed"
        );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const saveMilestoneData = createAsyncThunk(
  "projects/milestonesave",
  async (data: any, { getState, rejectWithValue }) => {
    try {
      ////console.log("reached save project");
      return data; // Return customer data
    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);
export const saveTaskData = createAsyncThunk(
  "projects/tasksave",
  async (Taskdata: {
    data: any;
    files: File[];
    previewFiles: any;
  }, { getState, rejectWithValue }) => {
    try {
      ////console.log("reached save project");
      return Taskdata; // Return customer data
    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getContractors = createAsyncThunk(
  "projects/contractors",
  async (_, { getState, rejectWithValue }) => {
    try {

            const userId = localStorage.getItem("userid");

      const url = `/api/v1/users/${userId}/contractors`;

      const response = await api.getEvents(url);
      return response.data;
    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);


export const updateProjectDetails = createAsyncThunk(
  "projects/updateProjectDetails",
  async (
    ProjectData: {
      data: {
        description?: string;
        startDate?: string | null;
        endDate?: string | null;
        priority?: string;
        status?: string;
        contractorID?: number;
        fundAllocation?: string;
        siteEngineerIDs?: number[];
        country?: string;
        state?: string;
        latitude?: string;
        longitude?: string;
        address?: string;
        city?: string;
        district?: string;
        postalCode?: string;
        fundingAgency?: string;
      };
      projectId: string;
    },
    { getState, rejectWithValue }
  ) => {
    try {
      ////console.log("update project called");

      const state = getState() as RootState;
      const userId = localStorage.getItem("userid");
      ////console.log("project id",ProjectData.projectId);

      ////console.log("reached get customers");

      if (!ProjectData) {
        return rejectWithValue("Project ID is not available.");
      }

      const url = `api/v1/users/${userId}/projects/${ProjectData.projectId}`;

      const response = await api.patchEvent(url, ProjectData?.data);
      return response.data; // Return customer data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {

        return rejectWithValue(

          error.response.data || "Project Updation failed"
        );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getFieldEngineers = createAsyncThunk(
  "projects/FieldEngineer",
  async (_, { getState, rejectWithValue }) => {
    try {
            const userId = localStorage.getItem("userid");

      const url = `/api/v1/users/${userId}/engineers`;

      const response = await api.getEvents(url);
      return response.data;
    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getAsignees = createAsyncThunk(
  "projects/Asignees",
  async (contractorId: string, { rejectWithValue }) => {
    try {
            const userId = localStorage.getItem("userid");

      const url = `/api/v1/users/${userId}/assignees/${contractorId}`;

      const response = await api.getEvents(url);
      return response.data;

    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);


export const updateProjectStatus = createAsyncThunk(
  "projects/updateProjectStatus",
  async ({ projectId, status }: { projectId: string; status: string }, { getState, rejectWithValue }) => {
    try {

      const userId = localStorage.getItem("userid");

      if (!projectId) {
        return rejectWithValue("Project ID is not available.");
      }

      const url = `api/v1/users/${userId}/projects/${projectId}/status`;

      const response = await api.patchEvent(url, { "status": status });
      return response.data; // Return customer data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data || "Status Changing failed"

        );
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getProjectsByid = createAsyncThunk(
  "projects/getbyid",
  async (id: string | number, { rejectWithValue }) => {
    try {
      ////console.log("reached get projects");
      const userid = await localStorage.getItem("userid");
      const url = `api/v1/users/${userid}/projects/${id}`;
      ////console.log("============= the urlllll=======================");
      ////console.log(url);
      ////console.log("====================================");
      const response = await api.getEvents(url);
      ////console.log("failedxxxxxxx");
      ////console.log("response getzzzzby id data", response.data);
      return response.data;
    } catch (error) {
      ////console.log("errorsss", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getStaffs = createAsyncThunk(
  "projects/staffs",
  async (ProjectId: string, { rejectWithValue }) => {
    try {
      const userid = localStorage.getItem("userid")
      const url = `/api/v1/users/${userid}/projects/${ProjectId}/staff`;

      const response = await api.getEvents(url);
      return response.data;

    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const updateStaffStatus = createAsyncThunk(
  "projects/UpdatestaffStatus",
  async ({ ProjectId, staffId, data }: { ProjectId: string, staffId: string, data: { "status": string } }, { rejectWithValue }) => {
    try {
      const userid = localStorage.getItem("userid")
      const url = `/api/v1/users/${userid}/projects/${ProjectId}/staff/${staffId}/status?status=${data.status}`;

      const response = await api.patchEvent(url, {});
      return response.data;

    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);


export const deleteProjectFile = createAsyncThunk(
  "projects/delteFile",
  async ({ ProjectId, fileId }: { ProjectId: string, fileId: string }, { rejectWithValue }) => {
    try {
      const userid = localStorage.getItem("userid")
      const url = `/api/v1/users/${userid}/projects/${ProjectId}/files/${fileId}`;

      const response = await api.deleteEvents(url);
      return response.data;

    } catch (error: unknown) {
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const UploadProjectFile = createAsyncThunk(
  "projects/uploadFile",
  async ({ formData, ProjectId }: { formData: FormData, ProjectId: string }, { rejectWithValue }) => {
    try {
      const userid = localStorage.getItem("userid")
      const url = `/api/v1/users/${userid}/projects/${ProjectId}/files`;

      const response = await api.postEvents(url, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data;

    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data || "File fetching failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getAllProjectFile = createAsyncThunk(
  "projects/getAllFile",
  async (
    {
      projectId,
      page,
      limit,
      search,
    }: { projectId: string; page?: number; limit?: number; search?: string },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const baseUrl = `/api/v1/users/${userId}/projects/${projectId}/files`;
      const queryParams = new URLSearchParams();

      if (search) queryParams.append("search", search);
      if (limit) queryParams.append("limit", String(limit));
      if (page) queryParams.append("page", String(page));

      const url = `${baseUrl}?${queryParams.toString()}`;

      const response = await api.getEvents(url);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data || "File fetching failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);


export const getApprovedProjectFile = createAsyncThunk(
  "projects/getApprovedFile",
  async (
    {
      projectId,
      page,
      limit,
      search,
    }: { projectId: string; page?: number; limit?: number; search?: string },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const baseUrl = `/api/v1/users/${userId}/projects/${projectId}/files/approved`;
      const queryParams = new URLSearchParams();

      if (search) queryParams.append("search", search);
      if (limit) queryParams.append("limit", String(limit));
      if (page) queryParams.append("page", String(page));

      const url = `${baseUrl}?${queryParams.toString()}`;

      const response = await api.getEvents(url);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data || "Approved file fetching failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const UpdateProjectFileStatus = createAsyncThunk(
  "projects/filestatus",
  async ({ projectId, status, fileId }: { projectId: string; status: string; fileId: string }, { rejectWithValue }) => {
    try {
      const userid = localStorage.getItem("userid")
      const url = `api/v1/users/${userid}/projects/${projectId}/files/${fileId}?fileStatus=${status}`;
      const response = await api.patchEvent(url, {});
      ////console.log('failed');
      ////console.log("response data",response.data);
      return response.data;
    } catch (error) {
      ////console.log("error",error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
)

const ProjectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    cancelProject: (state) => {
      state.loading = false;
      state.formData = null;
      state.previewprojectFiles = null;
      state.projectFiles = null;
      state.savedProject = null;
      state.error = null;
      state.drafted = null;
      localStorage.removeItem("projectpreviewfiles");
      localStorage.removeItem("projectData");

      localStorage.removeItem("completeProjectData");
    }, ClearMilestoneData: (state) => {
      state.savedMilestone = null;
    }
    // setSavedProject:(state,action)=>{
    // state.savedProject = action.payload?.data?.project;
    // state.projectFiles = action.payload?.files
    // state.previewprojectFiles = action.payload?.previewFiles
    // state.formData = action.payload?.formData
    // },
    // setSavedMilestone:(state,action)=>{
    //   state.savedMilestone = action.payload?.files
    //   },
    //   setSavedTask:(state,action)=>{
    //     state.savedTask = action.payload?.data?.project;
    //     state.TaskFiles = action.payload?.files
    //     state.previewTaskFiles = action.payload?.previewFiles
    //     }
  },
  extraReducers: (builder) => {
    builder
      .addCase(CreatenewProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreatenewProject.fulfilled, (state, action) => {
        state.loading = false;
        state.formData = null;
        state.previewprojectFiles = null;
        state.projectFiles = null;
        state.savedProject = null;
        state.savedMilestone = null;
        state.savedTask = null;
        state.error = null;
      })
      .addCase(CreatenewProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getProjectUpdate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProjectUpdate.fulfilled, (state, action) => {
        state.loading = false;
        state.updates = action.payload.updates;
        state.error = null;
      })
      .addCase(getProjectUpdate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getProjects.pending, (state) => {
        state.loading = true;
        state.projects = { Completed: [], Draft: [], InProgress: [], OnHold: [] };
        state.error = null;
      })
      .addCase(getProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload.message;
        state.error = null;
      })
      .addCase(getProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getProjectsByStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProjectsByStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.projectsByStatus = action.payload.projects;
        state.error = null;
      })
      .addCase(getProjectsByStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })


      .addCase(getProjectsDistrict.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProjectsDistrict.fulfilled, (state, action) => {
        state.loading = false;
        state.projectsBydistrict = action.payload.message;
        state.error = null;
      })
      .addCase(getProjectsDistrict.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(DeleteProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(DeleteProjects.fulfilled, (state, action) => {
        state.loading = false;
        getProjects();
        state.error = null;
      })
      .addCase(DeleteProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(PermenentDeleteProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(PermenentDeleteProjects.fulfilled, (state, action) => {
        state.loading = false;
        getProjects();
        state.error = null;
      })
      .addCase(PermenentDeleteProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateProjectStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProjectStatus.fulfilled, (state, action) => {
        state.loading = false;
        getProjects();
        state.error = null;
      })
      .addCase(updateProjectStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })


      .addCase(CreateProjectUpdate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreateProjectUpdate.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(CreateProjectUpdate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getProjecthistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProjecthistory.fulfilled, (state, action) => {
        state.loading = false;
        state.projectshistory = action.payload.message.histories;
        state.error = null;
      })
      .addCase(getProjecthistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(saveProjectData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveProjectData.fulfilled, (state, action) => {
        state.loading = false;
        ////console.log("inslice", action.payload);

        state.savedProject = action.payload?.data;
        state.projectFiles = action.payload?.files;
        state.previewprojectFiles = action.payload?.previewFiles;
        state.formData = action.payload?.formData;
        state.error = null;
      })
      .addCase(saveProjectData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(saveMilestoneData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveMilestoneData.fulfilled, (state, action) => {
        state.loading = false;

        ////console.log("in save milestone data", action.payload);

        state.savedMilestone = action.payload;
        state.error = null;
      })
      .addCase(saveMilestoneData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(saveTaskData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveTaskData.fulfilled, (state, action) => {
        state.loading = false;

        ////console.log("in save milestone data", action.payload);

        state.savedTask = action.payload.data;
        state.TaskFiles = action.payload?.files;
        state.previewTaskFiles = action.payload?.previewFiles;
        state.error = null;
      })
      .addCase(saveTaskData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getContractors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getContractors.fulfilled, (state, action) => {
        state.loading = false;
        ////console.log("payload", action.payload);
        state.contractors = action.payload.data;
        state.error = null;
      })
      .addCase(getContractors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getFieldEngineers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFieldEngineers.fulfilled, (state, action) => {
        state.loading = false;
        ////console.log("payload", action.payload);
        state.FieldEngineer = action.payload.message;
        state.error = null;
      })
      .addCase(getFieldEngineers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getAsignees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAsignees.fulfilled, (state, action) => {
        state.loading = false;
        state.assignees = action.payload.message;
        state.error = null;
      })
      .addCase(getAsignees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(saveAsDraft.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveAsDraft.fulfilled, (state, action) => {
        state.loading = false;
        state.drafted = action.payload?.message?.project;
        localStorage.setItem("drafted", "true");
        state.error = null;
      })
      .addCase(saveAsDraft.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getProjectsByid.pending, (state) => {
        state.loading = true;
        // state.ProjectDetial = null;

        state.error = null;
      })
      .addCase(getProjectsByid.fulfilled, (state, action) => {
        state.loading = false;
        state.ProjectDetial = action.payload?.project;
        state.error = null;
      })
      .addCase(getProjectsByid.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getStaffs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getStaffs.fulfilled, (state, action) => {
        state.loading = false;
        state.staffs = action.payload?.data;
        state.error = null;
      })
      .addCase(getStaffs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteProjectFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProjectFile.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteProjectFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(UploadProjectFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(UploadProjectFile.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(UploadProjectFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getAllProjectFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllProjectFile.fulfilled, (state, action) => {
        state.loading = false;
        ////console.log("inslice", action.payload);
        state.backendProjectfiles = action.payload?.message?.files;
        state.page = action.payload.message.page;
        state.total_pages = action.payload.message.total_pages;
        state.error = null;
      })
      .addCase(getAllProjectFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getApprovedProjectFile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getApprovedProjectFile.fulfilled, (state, action) => {
        state.loading = false;
        ////console.log("inslice", action.payload);
        state.backendProjectfiles = action.payload?.message?.files;
        state.page = action.payload.message.page;
        state.total_pages = action.payload.message.total_pages;
        state.error = null;
      })
      .addCase(getApprovedProjectFile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getProjectAffectingStart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProjectAffectingStart.fulfilled, (state, action) => {
        state.loading = false;
        ////console.log("inslice", action.payload);
        state.AffectedStart = action.payload?.message;
        state.error = null;
      })
      .addCase(getProjectAffectingStart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getProjectAffectingEnd.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProjectAffectingEnd.fulfilled, (state, action) => {
        state.loading = false;
        ////console.log("inslice", action.payload);
        state.AffectedEnd = action.payload?.message;
        state.error = null;
      })
      .addCase(getProjectAffectingEnd.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
  }
});
export const {
  cancelProject,
  ClearMilestoneData
} = ProjectSlice.actions;

export default ProjectSlice.reducer;