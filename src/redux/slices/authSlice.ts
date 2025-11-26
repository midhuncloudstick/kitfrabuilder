import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ApiClient,api } from '@/services/EventServices';
import axios from 'axios';
import { User } from '@/types/user';
import { decryptData, encryptData } from '@/components/Cryptojs';





interface AuthState {
  isAuthenticated: boolean | any ;
  user:User;
  loading: boolean;
  passwordloading:boolean
  error: string | null;
}

const userData = localStorage.getItem('user')
const token = localStorage.getItem('token')




const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  loading: false,
  error: null,
  passwordloading:false
};


if(userData && token){
  
  const decryptedUser = decryptData(userData);
  const parsedUser = JSON.parse(decryptedUser);
  
  initialState.user = parsedUser;
  initialState.isAuthenticated = true;

}

export const LoginUser = createAsyncThunk(
  "auth/login",
  async (user: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const url = "api/v1/users/login";
      const result = await api.postEvents(url, user);

      ////console.log('the login result',result.data);
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        // Ensure error.response?.data.error is a string or provide a fallback
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);

export const ForgotPasswordUser = createAsyncThunk(
  "auth/forgotPassword",
  async (phoneNumber: string, { rejectWithValue }) => {
    try {
      const url = `api/v1/users/forgot`; 
      const result = await api.postEvents(url,{"phoneNumber":phoneNumber}); 
      // ////console.log('Forgot password result:', result);
      return result.data;
    } catch (error: unknown) {
      console.error("forgot",error);
      
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);


export const otpverifyForgot = createAsyncThunk(
  'auth/otp',
  async ({otp,phone}:{otp:string;phone:string}, {rejectWithValue}) => {
    try {
      const response = await api.postEvents(`/api/v1/users/verify`, {"phoneNumber":phone,"otp":otp});
       return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Login");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
  }
);




export const logoutUser = createAsyncThunk(
  "auth/Logout",
  async (userid: number, { rejectWithValue }) => {
    try {
      ////console.log(token);
      const response = await api.postEvents(`/api/v1/users/logout/${userid}`,{token});
      
      
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Logout failed");
    }
  }
);


export const UpdatePassword = createAsyncThunk(
  'auth/updatepassword',
  async({old_password,new_password,userid}:{old_password:string,new_password:string,userid:string},{rejectWithValue})=>{
       try {
        const url = `api/v1/users/update/password/${userid}`
          // const url = 'api/v1/users/password/7'
          const response  = await api.patchEvent(url,{old_password,new_password})
          return response.data
       } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Failed to Contact");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
  }
)




export const ChangePasswordThroughOtp = createAsyncThunk(
  'auth/ChangePasswordThroughOtp',
  async({password,confirm_password,userid}:{password:string,confirm_password:string,userid:number},{rejectWithValue})=>{
       try {
        const url = `/api/v1/users/password/${userid}`
          // const url = 'api/v1/users/password/7'
          const response  = await api.patchEvent(url,{password,confirm_password})
          return response.data
       } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Failed to Contact");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
  }
)

export const SentOtp = createAsyncThunk(
  "user/sentotp",
  async ( userId:number
  ) => {
    try {
      const url =  `/api/v1/users/forgot/${userId}`
      const response = await api.getEvents(url);
      const userotpData = response.data;
      return userotpData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return error|| "user fetching failed";
      }
      return "An unexpected error occurred.";
    }
  }
);

export const otpverify = createAsyncThunk(
  'auth/otp',
  async (otp:string, {rejectWithValue}) => {
    try {
      const userid =  await  localStorage.getItem('userid')
      const response = await api.postEvents(`/api/v1/users/login/verify`, {otp:Number(otp),user_id:Number(userid)});
      const {token, message} = response.data
      localStorage.setItem('token',token)
       return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
          return rejectWithValue(error.response?.data || "Login");
        }
        return rejectWithValue("An unexpected error occurred.");
      }
  }
);


export const getUserDetialById = createAsyncThunk(
  "auth/UserById",
  async (_, { rejectWithValue }) => {
    try {
      const userid= localStorage.getItem("userid")
      const url = `/api/v1/users/${userid}/${userid}`;
      const result = await api.getEvents(url);
      return result.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        // Ensure error.response?.data.error is a string or provide a fallback
        const errorMessage =
          error.response?.data?.error || "An unexpected error occurred.";
        return rejectWithValue(errorMessage);
      }
      return rejectWithValue("An unexpected error occurred.");
    }
  }
);




  const authSlice = createSlice({
    name:'auth',
    initialState,
    reducers: {
      setUser: (state, action) => {
        ////console.log('log',action.payload);
        
        state.user = action.payload;
      },
    },
    extraReducers:(builder)=>{
      builder
      .addCase(LoginUser.pending,(state)=>{
        state.loading = true
        state.error =null
      })
      .addCase(LoginUser.fulfilled,(state,action)=>{
        localStorage.setItem('userid',action.payload.message.userid)
        state.loading =false
        state.error=null  
      })
      .addCase(LoginUser.rejected,(state,action)=>{
       state.loading=false
       ////console.log('action.payload',action.payload);
       
        state.error=action.payload as string
      })

      .addCase(otpverify.pending,(state)=>{
        state.loading = true
        state.error =null
      })
      .addCase(otpverify.fulfilled,(state,action)=>{
        state.loading =false
        state.user = action.payload.message
        localStorage.setItem('user', encryptData( JSON.stringify(action.payload.message)) )    

        state.error=null  
      })
      .addCase(otpverify.rejected,(state,action)=>{
       state.loading=false
       ////console.log('action.payload',action.payload);
       
        state.error=action.payload as string
      })
      
      .addCase(logoutUser.pending,(state)=>{
        state.loading = true
       })
       .addCase(logoutUser.fulfilled,(state,action)=>{
         ////console.log(action.payload);
         state.user =null
         state.isAuthenticated = false
         ////console.log(action.payload)
         state.loading =false
         state.error=null  

         
       })
       .addCase(logoutUser.rejected,(state,action)=>{  
         state.loading=false
         ////console.log('action.payload',action.payload);
         
         state.error=action.payload as string
       })

       .addCase(UpdatePassword.pending,(state)=>{
        state.passwordloading = true
        state.error =null
      })
      .addCase(UpdatePassword.fulfilled,(state)=>{
        state.passwordloading = false
        state.error =null
      })
      .addCase(UpdatePassword.rejected,(state)=>{
        state.passwordloading = false
        state.error =null
      })


      .addCase(ChangePasswordThroughOtp.pending,(state)=>{
        state.passwordloading = true
        state.error =null
      })
      .addCase(ChangePasswordThroughOtp.fulfilled,(state)=>{
        state.passwordloading = false
        state.error =null
      })
      .addCase(ChangePasswordThroughOtp.rejected,(state)=>{
        state.passwordloading = false
        state.error =null
      })
      .addCase(getUserDetialById.pending,(state)=>{
        state.loading = true
        state.error =null
      })
      .addCase(getUserDetialById.fulfilled,(state,action)=>{
        state.loading =false
        state.user = action.payload.message
        localStorage.setItem('user', encryptData( JSON.stringify(action.payload.message)) )    

        state.error=null  
      })
      .addCase(getUserDetialById.rejected,(state,action)=>{
       state.loading=false
       ////console.log('action.payload',action.payload);
       
        state.error=action.payload as string
      })
      
     
    }
  })



export const { 
  setUser, 

} = authSlice.actions;


export default authSlice.reducer;

