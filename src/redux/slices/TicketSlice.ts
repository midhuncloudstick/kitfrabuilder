import { api } from "@/services/EventServices";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../store";
import { Task } from "@/samples/SampleDatas";
import { User } from "@/types/user";
import { taskHistory } from "@/types/tasks";
import { Ticket } from "@/types/ticket";

interface savedTicketdata {
  Tickets: Ticket | null;
}

interface TicketResponse {
  id: number;
  ticket_id: string;
  description: string;
  responder_id: number;
  responder_role_id: number;
  created_at: string;
  updated_at: string;
  files: any;
  Ticket: Ticket;
  responder: User;
}

interface TicketResponseData {
  responses: TicketResponse[] | [];
  success?: boolean;
  ticket: Ticket;
}

interface TicketNotesData {
  id?:number;
  ticket_id?:string;
  description?:string;
  created_at?:string;
  created_by?:string;
  files?:any;
  Ticket?:Ticket;
  user?:User;
}



interface TicketState {
  Tickets: Ticket[];
  OtherTickets?:Ticket[]

  TicketResponse: TicketResponseData | null;
    TicketNotes: TicketNotesData [] | null;

  selectedTicket: Ticket | null;
  loading: boolean;
  error: string | null;
  page?: number;
  limit?: number;
  total_pages?: number;
  // Define the correct type here
}

const initialState: TicketState = {
  Tickets: [],
  OtherTickets:[],
  TicketResponse: null,
  TicketNotes:[],
  loading: false,
  error: null,
  page: 1,
  limit: 10,
  total_pages: 1,
  selectedTicket: null
};

export const getTickets = createAsyncThunk(
  "ticket/get",
  async ({
    projectid,
    page,
    limit,
    search
  }: {
    projectid: number;
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    try {
      const userId = localStorage.getItem("userid");

      const baseUrl = `api/v1/users/${userId}/projects/${projectid}/tickets`;
      const queryParams = new URLSearchParams();

      if (search !== undefined && search !== null && search !== "")
        queryParams.append("search", String(search));
      if(page)queryParams.append("page",String(page))
      if(limit)queryParams.append("limit",String(limit))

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

export const CreateTicket = createAsyncThunk(
  "ticket/create",
  async (
    {
      projectid,
      data
    }: {
      projectid: number;
      data: FormData;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `api/v1/users/${userId}/projects/${projectid}/tickets`;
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

export const getTicketsResponse = createAsyncThunk(
  "ticket/getresponse",
  async (ticketId: string) => {
    ////console.log("ticccccket id", ticketId);

    try {
      const userId = localStorage.getItem("userid");

      const url = `api/v1/users/${userId}/projects/ticketsbyid/${ticketId}`;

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

export const getTicketsNotes = createAsyncThunk(
  "ticket/getNotes",
  async (ticketId: string,
    { rejectWithValue }) => {
    ////console.log("ticccccket id", ticketId);

    try {
      const userId = localStorage.getItem("userid");

      const url = `api/v1/users/${userId}/projects/${ticketId}/notes`;

      const response = await api.getEvents(url);
      return response.data;
    }  catch (error: any) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data || "Update creation failed"
        );
      }
    }
  }
);

export const CreateTicketResponse = createAsyncThunk(
  "ticket/createResponse",
  async (
    {
      ticketId,
      data
    }: {
      ticketId: string;
      data: FormData;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `api/v1/users/${userId}/projects/${ticketId}/response`;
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

export const getOtherTickets = createAsyncThunk(
  "ticket/otherTickets",
  async ({
    contractorId,
    page,
    limit,
  }: {
    contractorId: string;
    page?: number;
    limit?: number;
  },{rejectWithValue})  => {
    try {
      const userId = localStorage.getItem("userid");

      const baseUrl =`api/v1/users/${userId}/projects/tickets/contractor/${contractorId}`;
      const queryParams = new URLSearchParams();

       if(page)queryParams.append("page",String(page))
      if(limit)queryParams.append("limit",String(limit))

      const url = `${baseUrl}?${queryParams.toString()}`;

      const response = await api.getEvents(url);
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

export const CreateTicketNotes = createAsyncThunk(
  "ticket/createNotes",
  async (
    {
      ticketId,
      data
    }: {
      ticketId: string;
      data: FormData;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `api/v1/users/${userId}/projects/${ticketId}/notes`;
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

export const DeleteTicketResponse = createAsyncThunk(
  "ticket/DeleteResponse",
  async (
    {
      ticketId,
      responseId
    }: {
      ticketId: string;
      responseId: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `api/v1/users/${userId}/projects/${ticketId}/response/${responseId}`;
      const response = await api.deleteEvents(url);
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

export const DeleteTicketNotes = createAsyncThunk(
  "ticket/DeleteNotes",
  async (
    {
      ticketId,
      noteId
    }: {
      ticketId: string;
      noteId: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `api/v1/users/${userId}/projects/${ticketId}/notes/${noteId}`;
      const response = await api.deleteEvents(url);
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

export const deletedTicket = createAsyncThunk(
  "ticket/delete",
  async ({ projectid, taskid }: { projectid: number; taskid: number }) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/${projectid}/ticket/${taskid}`;
      const response = await api.deleteEvents(url);
      const deleteData = response.data;
      return deleteData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error || "list view fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const UpdateTicketStatus = createAsyncThunk(
  "ticket/updateStatus",
  async ({ projectid, ticketid,status}: { projectid: string; ticketid: string ;status:string}) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/ticket/${ticketid}/status?status=${status}`;
      const response = await api.patchEvent(url,{});
      const deleteData = response.data;
      return deleteData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error || "list view fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const UpdateTicketPriority = createAsyncThunk(
  "ticket/updateStatus",
  async ({ projectid, ticketid,priority}: { projectid: string; ticketid: string ;priority:string}) => {
    try {
      const userId = localStorage.getItem("userid");
      const url = `/api/v1/users/${userId}/projects/ticket/${ticketid}/priority?priority=${priority}`;
      const response = await api.patchEvent(url,{});
      const deleteData = response.data;
      return deleteData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error || "list view fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

const ticketSlice = createSlice({
  name: "ticket",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getTickets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTickets.fulfilled, (state, action) => {
        state.Tickets = action.payload.message.tickets;
        state.page = action.payload.message.page;
        state.total_pages = action.payload.message.total_pages;
      })

      .addCase(getTickets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(CreateTicket.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreateTicket.fulfilled, (state, action) => {
        state.loading = false;

        ////console.log("action.payload", action.payload);
        state.error = null;
      })
      .addCase(CreateTicket.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getTicketsResponse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTicketsResponse.fulfilled, (state, action) => {
        state.TicketResponse = action.payload;
        state.error = null;
        state.loading = false;
      })

      .addCase(getTicketsResponse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(CreateTicketResponse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreateTicketResponse.fulfilled, (state, action) => {
        state.loading = false;

        ////console.log("action.payload", action.payload);
        state.error = null;
      })
      .addCase(CreateTicketResponse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deletedTicket.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletedTicket.fulfilled, (state, action) => {
        state.loading = false;
        state.Tickets = action.payload;
        ////console.log("action.payload", action.payload);
        state.error = null;
      })
      .addCase(deletedTicket.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(DeleteTicketResponse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(DeleteTicketResponse.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(DeleteTicketResponse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
       .addCase(getTicketsNotes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTicketsNotes.fulfilled, (state, action) => {
        state.loading = false;
        state.TicketNotes = action.payload.message
        state.error = null;
      })
      .addCase(getTicketsNotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
       .addCase(CreateTicketNotes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(CreateTicketNotes.fulfilled, (state, action) => {
        state.loading = false;

        ////console.log("action.payload", action.payload);
        state.error = null;
      })
      .addCase(CreateTicketNotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
       .addCase(getOtherTickets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOtherTickets.fulfilled, (state, action) => {
        state.loading = false;
        state.OtherTickets = action.payload.message.tickets
        state.page = action.payload.message.page
        state.total_pages = action.payload.message.total_pages
        state.error = null;
      })
      .addCase(getOtherTickets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
  }
});

// export const { addTask, updateTask, setTickets } = Ticketslice.actions;
export default ticketSlice.reducer;
