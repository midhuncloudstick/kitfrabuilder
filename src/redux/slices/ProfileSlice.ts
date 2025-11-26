import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ProfileState {
  name: string;
  jobTitle: string;
  workEmail: string;
  workMobile: string;
  manager: string;
  idNo: string;
  dateOfBirth: string;
  bloodGroup: string;
  street: string;
  city: string;
  district: string;
  state: string;
  country: string;
  pincode: string;
  personalEmail: string;
  personalPhone: string;
  gender: string;
  maritalStatus: string;
  profilePicture: string | null;
  isEditing: boolean;
}

const initialState: ProfileState = {
  name: "Prayathna Narayanan",
  jobTitle: "Software Developer",
  workEmail: "prayathna@cloudstick.io",
  workMobile: "+1 800-778-7879",
  manager: "John Doe",
  idNo: "EMP12345",
  dateOfBirth: "1995-06-15",
  bloodGroup: "O+",
  street: "",
  city: "",
  district: "",
  state: "",
  country: "",
  pincode: "",
  personalEmail: "",
  personalPhone: "",
  gender: "Male",
  maritalStatus: "Single",
  profilePicture: null,
  isEditing: false,
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    updateProfile: (state, action: PayloadAction<Partial<ProfileState>>) => {
      Object.assign(state, action.payload);
    },
    toggleEditMode: (state) => {
      state.isEditing = !state.isEditing;
    },
    removeProfilePicture: (state) => {
      state.profilePicture = null;
    },
  },
});

export const { updateProfile, toggleEditMode, removeProfilePicture } = profileSlice.actions;
export default profileSlice.reducer;
