import { api } from "@/services/EventServices";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../store";
import { Task } from "@/samples/SampleDatas";
import {User } from "@/types/user"
import { SubTask } from "@/types/subtask";
import {subtaskHistory} from "@/types/subtask";
import { Timesheet} from "@/types/timesheet"
import { ProjectFile } from "./projectSlice";





interface SubTaskState {
    subtasks: SubTask[];
    selectedsubTask: SubTask | null;
    loading: boolean; 
    error: string | null;
    page: number;
    limit: number;
    total_pages: number;
    subTaskFiles?:ProjectFile[]|[]; 
    subTaskUpdates:any[];
    subTaskHistory:subtaskHistory[]| null;
    timesheet:Timesheet[];
    selectedTimesheet:  Timesheet|null
  }
  
  const initialState: SubTaskState = {
    subtasks: [],
   selectedsubTask :null,
    loading: false,
    error: null,
    page: 1,
    limit: 10,
    total_pages: 1,
  subTaskUpdates:[],
  subTaskFiles:[],
  subTaskHistory:[],
  timesheet:[],
  selectedTimesheet:null,
  };

export const getDownloadUrl = createAsyncThunk(
  "subtasks/getDownload",
  async ({ taskId,filepath }: { taskId: string; filepath?: string;},{ rejectWithValue }) => {
    
    try {
      const userId = localStorage.getItem("userid");

     const url =`api/v1/users/${userId}/subtask/${taskId}/files/view-file?filePath=${filepath}`

      const response = await api.getEvents(url);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error || "Fileview fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);


export const deletedSubTaskFile = createAsyncThunk(
  "subtasks/deletefile",
  async ({ taskId,fileId }: { taskId: string; fileId?: string;},{ rejectWithValue }) => {
    
    try {
      const userId = localStorage.getItem("userid");

     const url =`api/v1/users/${userId}/subtask/${taskId}/files/${fileId}/delete`

      const response = await api.deleteEvents(url);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error || "Fileview fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const UpdateSubTaskFileStatus = createAsyncThunk(
  "subtask/filestatus",
  async({taskId,status,fileId}:{taskId:string;status:string;fileId:string},{rejectWithValue})=>{
      try {
          const userid = localStorage.getItem("userid")
          const url = `api/v1/users/${userid}/subtask/${taskId}/files/${fileId}/approve`;
          const response = await api.patchEvent(url,{"status":status});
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


export const getSubTasks = createAsyncThunk(
  "tasks/getsubTasks",
  async ({ taskid, page, limit,search }: { taskid: number; page?: number; limit?: number; search?:string }) => {
    ////console.log("getsubTasks called with params:", { taskid, page, limit ,search});
    try {
      const userId = localStorage.getItem("userid");
    //   ////console.log("userrrrrid:",userId)

    //   ////console.log("User ID from localStorage:", userId);
      ////console.log("projectid",taskid)

      
       const baseUrl =`/api/v1/users/${userId}/tasks/${taskid}/subtasks/list`
   const queryParams = new URLSearchParams();

  if (search !== undefined && search !== null && search !== '') queryParams.append('search', String(search));
if (limit) queryParams.append('limit', String(limit));
if (page) queryParams.append('page', String(page));
  const url = `${baseUrl}?${queryParams.toString()}`;
   


      // const url = page && limit&& search
      //   ? `/api/v1/users/14/tasks/${taskid}/subtasks/list?page=${page}&limit=${limit}&search=${search}`
      //   : limit && search
      //   ? `/api/v1/users/14/tasks/${taskid}/subtasks/list?page=${page}&limit=${limit}`
      //   : page
      //   ? `/api/v1/users/14/tasks/${taskid}/subtasks/list?page=${page}&limit=10`
      //   : `/api/v1/users/14/tasks/${taskid}/subtasks/list`;

      const response = await api.getEvents(url);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error || "subtasks fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const getSubTasksChildren = createAsyncThunk(
  "tasks/getsubTasksChildren",
  async ({ taskid,subtaskId, page, limit,search }: { taskid: number;subtaskId:number; page?: number; limit?: number; search?:string }) => {
    ////console.log("getsubTasks called with params:", { taskid, page, limit ,search});
    try {
      const userId = localStorage.getItem("userid");
    //   ////console.log("userrrrrid:",userId)

    //   ////console.log("User ID from localStorage:", userId);
      ////console.log("projectid",taskid)

      
       const baseUrl =`/api/v1/users/${userId}/tasks/${taskid}/subtasks/${subtaskId}/child_tasks`
   const queryParams = new URLSearchParams();

  if (search !== undefined && search !== null && search !== '') queryParams.append('search', String(search));
if (limit) queryParams.append('limit', String(limit));
if (page) queryParams.append('page', String(page));
  const url = `${baseUrl}?${queryParams.toString()}`;
   


      // const url = page && limit&& search
      //   ? `/api/v1/users/14/tasks/${taskid}/subtasks/list?page=${page}&limit=${limit}&search=${search}`
      //   : limit && search
      //   ? `/api/v1/users/14/tasks/${taskid}/subtasks/list?page=${page}&limit=${limit}`
      //   : page
      //   ? `/api/v1/users/14/tasks/${taskid}/subtasks/list?page=${page}&limit=10`
      //   : `/api/v1/users/14/tasks/${taskid}/subtasks/list`;

      const response = await api.getEvents(url);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error || "subtasks fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const CreateSubTasks = createAsyncThunk(
  "task/createsubtask",
  async (
    {
      
      taskid,
      data
    }: {
      taskid: number;
      data: FormData;
      
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/tasks/${taskid}/subtasks/create`;
      const response = await api.postEvents(url, data, {headers: { "Content-Type": "multipart/form-data" }});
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




export const UpdateAllsubTask = createAsyncThunk(
    "subtask/allsubtask",
    async (
      {
        subtaskid,
        taskid,
        data
      }: {
        subtaskid:string,
        taskid: string;
        data: FormData;
        
      },
      { rejectWithValue }
    ) => {
      try {
        const userId = localStorage.getItem("userid");
        ////console.log("idssssssss",subtaskid,taskid)
        const url = `/api/v1/users/${userId}/tasks/${taskid}/subtasks/update/${subtaskid}`;
        const response = await api.putEvent(url, data, {headers: { "Content-Type": "multipart/form-data" }});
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

  
export const getsubTaskUpdate = createAsyncThunk(
  "task/ListsubTaskUpdate",
  async (
    {subtaskid,taskid}: {subtaskid: number,taskid:number},{rejectWithValue}
  ) => {
    ////console.log("getTaskUpdate called with params:", { subtaskid, taskid });
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/subtask/${subtaskid}/subtaskupdates/list`
      const response = await api.getEvents(url);
      const subTaskUpdateData = response.data;
      return subTaskUpdateData;
    }  catch (error: unknown) {
      console.error("Error in getProjectUpdate:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project by id failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const deleteSubTaskUpdates = createAsyncThunk(
  "SubTask/deleteSubTaskupdate",
  async (
    { subtaskid,updateId }: { subtaskid:string; updateId: string },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/subtask/${subtaskid}/subtaskupdates/${updateId}/delete`;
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


export const HistoryOfsubTaskUpdate = createAsyncThunk(
  "task/HistoryOfsubTaskUpdate",
  async (
    {subtaskid}: {subtaskid: number},{rejectWithValue}
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/subtask/${subtaskid}/subtaskupdates/subtask-history`
      const response = await api.getEvents(url);
      const historytsubTaskUpdateData = response.data;
      return historytsubTaskUpdateData;
    } catch (error: unknown) {
      console.error("Error in getProjectUpdate:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project by id failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const deletedSubTaskUpdate = createAsyncThunk(
    "task/delete-update",
    async (
      {subtaskid,taskid,subtaskUpdateid}: {subtaskid: number,taskid:number,subtaskUpdateid:number},
    ) => {
      try {
        const userId = localStorage.getItem("userid");
        const url = `/api/v1/users/${userId}/tasks/${taskid}/subtask/${subtaskid}/subtaskupdates/${subtaskUpdateid}/delete`;
        const response = await api.deleteEvents(url);
        const deleteData = response.data;
        return deleteData;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return error|| "list view fetching failed";
        }
        return "An unexpected error occurred.";
      }
    }
  );

export const deletedSubTask = createAsyncThunk(
  "task/delete",
  async (
    {subtaskid,taskid}: {subtaskid: number,taskid:number},
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/tasks/${taskid}/subtasks/delete/${subtaskid}`;
      const response = await api.deleteEvents(url);
      const deleteData = response.data;
      return deleteData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| "list view fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const UpdatesubTaskStatus = createAsyncThunk(
  "task/updatestatus",
  async (
    {subtaskid,taskid,subtask_status}: {subtaskid: number,taskid:number,subtask_status:string},{rejectWithValue}
  ) => {
    ////console.log("task_status",subtask_status);
    
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/tasks/${taskid}/subtasks/update/status/${subtaskid}`
      const response = await api.patchEvent(url,{subtask_status:subtask_status});
      const updateStatusData = response.data;
      return updateStatusData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| "list view fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);



export const CreatesubTaskUpdates = createAsyncThunk(
  "task/createsubtaskupdate",
  async (
    {
      taskid,
      subtaskid,
      data
    }: {
      taskid:number,
      subtaskid: number;
      data: FormData;
      
    },
    { rejectWithValue }
  ) => {
    try {
      // ////console.log("taskiiiiiiiiiid",taskid)
      // ////console.log("projectid",subtaskid)
      const userId = localStorage.getItem("userid");
      const url = `api/v1/users/${userId}/subtask/${subtaskid}/subtaskupdates/create`;
      const response = await api.postEvents(url, data, {headers: { "Content-Type": "multipart/form-data" }});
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

export const getSubTaskById = createAsyncThunk(
  "task/subtaskbyid",
  async (
    {taskid,subtaskid}: {taskid:number,subtaskid:number},{rejectWithValue}
    
  ) => {
    ////console.log("getTaskUpdate called with params:", { taskid });
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/tasks/${taskid}/subtasks/get/${subtaskid}`
    
      const response = await api.getEvents(url);
      const subTaskUpdateData = response.data;
      return subTaskUpdateData;
    } catch (error: unknown) {
     if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const CreateTimesheet = createAsyncThunk(
    
  "timesheet/create",
  async (
    {timesheet,subtaskid}: {subtaskid:number,timesheet: {timesheet_description: string; time_spent:number; date: string; }},
    { rejectWithValue }
  ) => {
    try {
      ////console.log({timesheet,subtaskid});
      
      const userId = localStorage.getItem("userid")
      // ////console.log("User ID from localStorage:", userId);

      const url = `/api/v1/users/${userId}/subtask/${subtaskid}/timesheets/create`;
      const response = await api.postEvents(url, timesheet);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data || "timesheet creation failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getTimesheet = createAsyncThunk(
  "timesheet/get",
  async (
    subtaskid:any,
    
  ) => {
    ////console.log("getTimeSheet called with params:", { subtaskid });
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/subtask/${subtaskid}/timesheets/list`
    
      const response = await api.getEvents(url);
      const timesheetData = response.data;
      return timesheetData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| " fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const deletedTimesheet = createAsyncThunk(
  "timesheet/delete",
  async (
    {subtaskid,timesheetid}: {timesheetid: number,subtaskid:number},
  ) => {
    try {
      ////console.log('TimeSheetIiiid',timesheetid)
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/subtask/${subtaskid}/timesheets/delete/${timesheetid}`;
      const response = await api.deleteEvents(url);
      const deleteData = response.data;
      return deleteData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| "fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const getSubTaskFile = createAsyncThunk(
  "task/getSubTaskFile",
  async (
    { taskid }: { taskid: string },
    { rejectWithValue }
  ) => {
    try {
      const userid = localStorage.getItem("userid");
      const url = `/api/v1/users/${userid}/subtask/${taskid}/files/list`;
      ////console.log('get sub taskm file',url);
      const result = await api.getEvents(url);
      ////console.log("taskkkkby idddd", result.data);
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| "fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
)

const taskSlice = createSlice({
  name: "subtasks",
  initialState,
  reducers: {
    // addTask: (state, action: PayloadAction<Task>) => {
    //   state.subtasks.push({
    //     ...action.payload,
    //     startDate: new Date(action.payload.startDate).toISOString(),
    //     endDate: new Date(action.payload.endDate).toISOString(),
    //     status: action.payload.status, // Ensure this matches "NotStarted" | "InProgress" | "Completed"
    //     taskCost: action.payload.taskCost || "0",
    //   });
    // },
    // updateTask: (state, action: PayloadAction<Task>) => {
    //   const index = state.tasks.findIndex((task) => task.ID === action.payload.ID);
    //   if (index !== -1) {
    //     state.tasks[index] = {
    //       ...action.payload,
    //       startDate: new Date(action.payload.startDate).toISOString(),
    //       endDate: new Date(action.payload.endDate).toISOString(),
    //       status: action.payload.status, // Ensure this matches "NotStarted" | "InProgress" | "Completed"
    //       taskCost: action.payload.taskCost || "0",
    //     };
    //   }
    // },
    // deleteTask: (state, action: PayloadAction<number>) => {
    //   state.tasks = state.tasks.filter((task) => task.ID !== action.payload);
    // },
    // setTasks: (state, action: PayloadAction<Task[]>) => {
    //   state.tasks = action.payload.map((task) => ({
    //     ...task,
    //     startDate: task.startDate ? new Date(task.startDate).toISOString() : null, // Validate start_date
    //     endDate: task.endDate ? new Date(task.endDate).toISOString() : null,       // Validate end_date
    //     status: task.status === "NotStarted"
    //       ? "NotStarted"
    //       : task.status === "InProgress"
    //       ? "InProgress"
    //       : task.status === "Completed"
    //       ? "Completed"
    //       : task.status, // Map status values
    //     taskCost: task.taskCost || "0",
    //   }));
    // },
    },


    

 extraReducers: (builder) => {
     builder
       .addCase(getSubTasks.pending, (state) => {
            state.loading = true;
            state.subtasks = []
            state.error = null;
          })
       
          .addCase(getSubTasks.fulfilled, (state, action) => {
            state.subtasks = action.payload?.data?.subtasks;
            state.page = action.payload.data?.page;
            state.total_pages = action.payload.data?.total_pages;
          })
        
          .addCase(getSubTasks.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 
          .addCase(getSubTasksChildren.pending, (state) => {
            state.loading = true;
            state.subtasks = []
            state.error = null;
          })
       
          .addCase(getSubTasksChildren.fulfilled, (state, action) => {
            state.subtasks = action.payload?.data?.subtasks;
            state.page = action.payload.data?.page;
            state.total_pages = action.payload.data?.total_pages;
          })
        
          .addCase(getSubTasksChildren.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(CreateSubTasks.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(CreateSubTasks.fulfilled, (state, action) => {
            state.loading = false;
            
          })
          .addCase(CreateSubTasks.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(getsubTaskUpdate.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(getsubTaskUpdate.fulfilled, (state, action) => {
            state.loading = false;
            state.subTaskUpdates=action.payload.message;
            // state.taskupdates =action.payload.task_updates;
            // ////console.log("action.payload", action.payload.task_updates);
            state.error = null;
          })
          .addCase(getsubTaskUpdate.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(HistoryOfsubTaskUpdate.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(HistoryOfsubTaskUpdate.fulfilled, (state, action) => {
            state.loading = false;
            state.subTaskHistory =action.payload.message.histories;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(HistoryOfsubTaskUpdate.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 
          .addCase(deletedSubTask.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(deletedSubTask.fulfilled, (state, action) => {
            state.loading = false;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(deletedSubTask.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(UpdatesubTaskStatus.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(UpdatesubTaskStatus.fulfilled, (state, action) => {
            state.loading = false;
            state.subtasks =action.payload.message;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(UpdatesubTaskStatus.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(UpdateAllsubTask.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(UpdateAllsubTask.fulfilled, (state, action) => {
            state.loading = false;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(UpdateAllsubTask.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(CreatesubTaskUpdates.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(CreatesubTaskUpdates.fulfilled, (state, action) => {
            state.loading = false;
            //  state.taskupdates =action.payload.task_updates;            
            ////console.log("action.payload", action.payload.task_updates);
            state.error = null;
          })
          .addCase(CreatesubTaskUpdates.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(getSubTaskById.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(getSubTaskById.fulfilled, (state, action) => {
            state.loading = false;
            state.selectedsubTask =action.payload.message;
            // ////console.log("action.payload", action.payload.message);
            state.error = null;
          })
          .addCase(getSubTaskById.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 
          .addCase(deletedSubTaskUpdate.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(deletedSubTaskUpdate.fulfilled, (state, action) => {
            state.loading = false;
            state.subtasks =action.payload;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(deletedSubTaskUpdate.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(CreateTimesheet.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(CreateTimesheet.fulfilled, (state, action) => {
            state.loading = false;
            state.timesheet =action.payload.message;
            // ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(CreateTimesheet.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(getTimesheet.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(getTimesheet.fulfilled, (state, action) => {
            state.loading = false;
            state.timesheet =action.payload.message;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(getTimesheet.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 
          .addCase(deletedTimesheet.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(deletedTimesheet.fulfilled, (state, action) => {
            state.loading = false;
            state.timesheet =action.payload;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(deletedTimesheet.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 
           .addCase(getSubTaskFile.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(getSubTaskFile.fulfilled, (state, action) => {
            state.loading = false;
            state.subTaskFiles =action.payload.files;
            state.error = null;
          })
          .addCase(getSubTaskFile.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 


          
       
   } 
});

export const {} = taskSlice.actions;
export default taskSlice.reducer;
