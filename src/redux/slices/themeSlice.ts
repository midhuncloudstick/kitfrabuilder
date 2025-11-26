import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Load theme from localStorage or default to "light"
const initialTheme = localStorage.getItem("Localtheme") || "light";

const themeSlice = createSlice({
  name: "theme",
  initialState: { color: initialTheme },
  reducers: {
    setTheme: (state, action: PayloadAction<string>) => {
      state.color = action.payload;
      localStorage.setItem("Localtheme", action.payload); // Persist theme
      document.documentElement.setAttribute("data-theme", action.payload); // Apply theme
    },
  },
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;
