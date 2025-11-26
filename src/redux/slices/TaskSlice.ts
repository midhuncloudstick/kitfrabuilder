import { api } from "@/services/EventServices";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../store";
import { Task } from "@/samples/SampleDatas";
import {User } from "@/types/user"
import {taskHistory} from "@/types/tasks"
import { ProjectFile } from "./projectSlice";

interface savedTaskdata{
  tasks: Task | null;
}



interface TaskState {
  tasks: Task[];
  selectedTask: Task | null;
  loading: boolean;
  error: string | null;
  page?: number;
  limit?: number;
  taskFiles?:ProjectFile[]|[];
  total_pages?: number;
  taskupdates?: any[]; 
  saveTasks: savedTaskdata | null;
  taskhistory:taskHistory[] | null;
 
  // Define the correct type here
}

const initialState: TaskState = {
  tasks: [],
  loading: false,
  error: null,
  page: 1,
  limit: 10,
  taskFiles:[],
  total_pages: 1,
  taskhistory:[],
  taskupdates: [],
  saveTasks: null,
  selectedTask: null,
};

export const getDownloadUrl = createAsyncThunk(
  "tasks/getDownload",
  async ({ taskId,filepath }: { taskId: string; filepath?: string;},{ rejectWithValue }) => {
    
    try {
      const userId = localStorage.getItem("userid");

     const url =`api/v1/users/${userId}/tasks/${taskId}/files/view-file?filePath=${filepath}`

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

export const deletedTaskFile = createAsyncThunk(
  "tasks/deletefile",
  async ({ taskId,fileId }: { taskId: string; fileId?: string;},{ rejectWithValue }) => {
    
    try {
      const userId = localStorage.getItem("userid");

     const url =`api/v1/users/${userId}/tasks/${taskId}/files/${fileId}/delete`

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

export const UpdateTaskFileStatus = createAsyncThunk(
  "task/filestatus",
  async({taskId,status,fileId}:{taskId:string;status:string;fileId:string},{rejectWithValue})=>{
      try {
          const userid = localStorage.getItem("userid")
          const url = `api/v1/users/${userid}/tasks/${taskId}/files/${fileId}/approve`;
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



export const getTasks = createAsyncThunk(
  "tasks/getTasks",
  async ({ milestoneId, page, limit,search}: { milestoneId: number|string; page?: number; limit?: number;search?:string }) => {
    ////console.log("getTasks called with params:", { projectid, page, limit });
    try {
      const userId = localStorage.getItem("userid");

      ////console.log("User ID from localStorage:", userId);
      ////console.log("projectid",projectid)

       const baseUrl =`/api/v1/users/${userId}/milestone/${milestoneId}/tasks`
   const queryParams = new URLSearchParams();

  if (search !== undefined && search !== null && search !== '') queryParams.append('search', String(search));
if (limit) queryParams.append('limit', String(limit));
if (page) queryParams.append('page', String(page));
  const url = `${baseUrl}?${queryParams.toString()}`;
   

      
      const response = await api.getEvents(url);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error || "taskview fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const getTaskFile = createAsyncThunk(
  "task/getTaskFile",
  async (
    { taskid }: { taskid: string },
    { rejectWithValue }
  ) => {
    try {
      const userid = localStorage.getItem("userid");
      const url = `/api/v1/users/${userid}/tasks/${taskid}/files/list`;
      const result = await api.getEvents(url);
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| "fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
)

export const CreateTasks = createAsyncThunk(
  "task/createtask",
  async (
    {
    
      milestoneId,
      data
    }: {  
     
      milestoneId: number;
      data: FormData;
      
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `api/v1/users/${userId}/milestone/${milestoneId}/tasks`;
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

export const getTaskUpdate = createAsyncThunk(
  "task/ListTaskUpdate",
  async (
    {milestoneId,taskid}: {milestoneId: number,taskid:number},{rejectWithValue}
  ) => {
    ////console.log("getTaskUpdate called with params:", { projectid, taskid });
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/milestone/${milestoneId}/tasks/${taskid}/submit-update`
      const response = await api.getEvents(url);
      const TaskUpdateData = response.data;
      return TaskUpdateData;
    }  catch (error: unknown) {
      console.error("Error in getProjectUpdate:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project by id failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);


export const deleteTaskUpdates = createAsyncThunk(
  "project/deleteprojectupdate",
  async (
    { milestoneId,updateId,taskId }: { milestoneId: string;taskId:string; updateId: string },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/milestone/${milestoneId}/tasks/${taskId}/submit-update/${updateId}`;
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


export const HistoryOfTaskUpdate = createAsyncThunk(
  "task/HistoryOfTaskUpdate",
  async (
    {milestoneId,taskid}: {milestoneId: number,taskid:number},{rejectWithValue}
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/milestone/${milestoneId}/tasks/${taskid}/history`
      const response = await api.getEvents(url);
      const historytTaskUpdateData = response.data;
      return historytTaskUpdateData;
    } catch (error: unknown) {
      console.error("Error in getProjectUpdate:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project by id failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);



export const deletedTask = createAsyncThunk(
  "task/delete",
  async (
    {milestoneId,taskid}: {milestoneId: number,taskid:number},{rejectWithValue}
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/milestone/${milestoneId}/tasks/${taskid}`;
      const response = await api.deleteEvents(url);
      const deleteData = response.data;
      return deleteData;
    }  catch (error: any) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data || "Update creation failed"
        );
      }
    }
  }
);

export const UpdateTaskStatus = createAsyncThunk(
  "task/updateStatus",
  async (
    {milestoneId,taskid,status}: {milestoneId: number,taskid:number,status:string},
  ) => {
    ////console.log("task_status",status);
    
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/milestone/${milestoneId}/tasks/${taskid}/status`
      const response = await api.patchEvent(url,{status:status});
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

export const UpdateAllTask = createAsyncThunk(
  "task/allsubtask",
  async (
    {
      milestoneId,
      taskid,
      data
    }: {
      milestoneId:string,
      taskid: string;
      data: FormData;
      
    },
    { rejectWithValue }
  ) => {
    try {
      ////console.log("taskssssidsss",taskid)
      const userId = localStorage.getItem("userid");
      ////console.log("idddddddddddd",milestoneId,taskid)
      const url = `/api/v1/users/${userId}/milestone/${milestoneId}/tasks/${taskid}`;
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

export const CreateTaskUpdates = createAsyncThunk(
  "task/createtaskupdate",
  async (
    {
      taskid,
      milestoneId,
      data
    }: {
      taskid:number,
      milestoneId: number;
      data: FormData;
      
    },
    { rejectWithValue }
  ) => {
    try {
      ////console.log("taskiiiiiiiiiid",taskid)
      ////console.log("milestoneId",milestoneId)
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/milestone/${milestoneId}/tasks/${taskid}/submit-update`;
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

export const getListTaskById = createAsyncThunk(
  "task/listtaskbyid",
  async (
    {milestoneId,taskid}: {milestoneId: number,taskid:number},{rejectWithValue}
  ) => {
    ////console.log("getTaskUpdate called with params:", { milestoneId, taskid });
    try {
      const userId = localStorage.getItem("userid");
      const url =  `/api/v1/users/${userId}/milestone/${milestoneId}/tasks/${taskid}`
    
      const response = await api.getEvents(url);
      const TaskUpdateData = response.data;
      return TaskUpdateData;
    } catch (error: unknown) {
       if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const getFundList = createAsyncThunk(
  "task/fundList",
  async (
    projectid: string,{rejectWithValue}
  ) => {
    ////console.log("getTaskUpdate called with params:", { projectid, taskid });
    try {
      const userId = localStorage.getItem("userid");
      const url =  `api/v1/users/${userId}/projects/${projectid}/funds`
    
      const response = await api.getEvents(url);
      const TaskUpdateData = response.data;
      return TaskUpdateData;
    } catch (error: unknown) {
      console.error("Error in getProjectUpdate:", error);
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error?.response?.data || "project by id failed");
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    addTask: (state, action: PayloadAction<Task>) => {
      state.tasks.push({
        ...action.payload,
        startDate: new Date(action.payload.startDate).toISOString(),
        endDate: new Date(action.payload.endDate).toISOString(),
        status: action.payload.status, // Ensure this matches "NotStarted" | "InProgress" | "Completed"
        taskCost: action.payload.taskCost || "0",
      });
    },
    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.tasks.findIndex((task) => task.ID === action.payload.ID);
      if (index !== -1) {
        state.tasks[index] = {
          ...action.payload,
          startDate: new Date(action.payload.startDate).toISOString(),
          endDate: new Date(action.payload.endDate).toISOString(),
          status: action.payload.status, // Ensure this matches "NotStarted" | "InProgress" | "Completed"
          taskCost: action.payload.taskCost || "0",
        };
      }
    },
    // deleteTask: (state, action: PayloadAction<number>) => {
    //   state.tasks = state.tasks.filter((task) => task.ID !== action.payload);
    // },
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.tasks = action.payload.map((task) => ({
        ...task,
        startDate: task.startDate ? new Date(task.startDate).toISOString() : null, // Validate start_date
        endDate: task.endDate ? new Date(task.endDate).toISOString() : null,       // Validate end_date
        status: task.status === "NotStarted"
          ? "NotStarted"
          : task.status === "InProgress"
          ? "InProgress"
          : task.status === "Completed"
          ? "Completed"
          : task.status, // Map status values
        taskCost: task.taskCost || "0",
      }));
    },
    setTaskData: (state, action: PayloadAction<Task>) => {
      state.tasks = [action.payload]
    },
  },


 extraReducers: (builder) => {
     builder
       .addCase(getTasks.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          // .addCase(getTasks.fulfilled, (state, action) => {
          //   state.loading = false;
          //   state.tasks = action.payload.message.tasks;
          //   state.page = action.payload.message.page;
          //   state.limit = action.payload.message.limit;
          //   state.total_pages = action.payload.message.total_pages;
          //   state.error = null;
          // })
          .addCase(getTasks.fulfilled, (state, action) => {
            state.tasks = action.payload.message.tasks;
            state.page = action.payload.message.page;
            state.total_pages = action.payload.message.total_pages;
          })
        
          .addCase(getTasks.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(CreateTasks.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(CreateTasks.fulfilled, (state, action) => {
            state.loading = false;
           state.tasks = [action.payload.message]
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(CreateTasks.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(getTaskUpdate.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(getTaskUpdate.fulfilled, (state, action) => {
            state.loading = false;
            state.taskupdates =action.payload.task_updates;
            // ////console.log("action.payload", action.payload.task_updates);
            state.error = null;
          })
          .addCase(getTaskUpdate.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(HistoryOfTaskUpdate.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(HistoryOfTaskUpdate.fulfilled, (state, action) => {
            state.loading = false;
            state.taskhistory =action.payload.message.histories;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(HistoryOfTaskUpdate.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 
          .addCase(deletedTask.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(deletedTask.fulfilled, (state, action) => {
            state.loading = false;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(deletedTask.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(UpdateTaskStatus.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(UpdateTaskStatus.fulfilled, (state, action) => {
            state.loading = false;
            //state.tasks =action.payload;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(UpdateTaskStatus.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(UpdateAllTask.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(UpdateAllTask.fulfilled, (state, action) => {
            state.loading = false;
            state.selectedTask =action.payload.message;
            ////console.log("action.payload", action.payload);
            state.error = null;
          })
          .addCase(UpdateAllTask.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(CreateTaskUpdates.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(CreateTaskUpdates.fulfilled, (state, action) => {
            state.loading = false;
             state.taskupdates =action.payload.task_updates;            
            ////console.log("action.payload", action.payload.task_updates);
            state.error = null;
          })
          .addCase(CreateTaskUpdates.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(getListTaskById.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(getListTaskById.fulfilled, (state, action) => {
            state.loading = false;
            state.selectedTask =action.payload.message;
            // ////console.log("action.payload", action.payload.message);
            state.error = null;
          })
          .addCase(getListTaskById.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          .addCase(getTaskFile.pending, (state) => {
            state.loading = true;
            state.error = null;
          })
          .addCase(getTaskFile.fulfilled, (state, action) => {
            state.loading = false;
            state.taskFiles =action.payload.files;
            // ////console.log("action.payload", action.payload.message);
            state.error = null;
          })
          .addCase(getTaskFile.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
          }) 

          
       
   } 
});

export const { addTask, updateTask, setTasks,setTaskData } = taskSlice.actions;
export default taskSlice.reducer;
