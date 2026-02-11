import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UiState {
  selectedSectionId: string | null;
  sidebarOpen: boolean;
  previewMode: boolean;
}

const initialState: UiState = {
  selectedSectionId: null,
  sidebarOpen: true,
  previewMode: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    selectSection(state, action: PayloadAction<string | null>) {
      state.selectedSectionId = action.payload;
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
    setPreviewMode(state, action: PayloadAction<boolean>) {
      state.previewMode = action.payload;
    },
  },
});

export const { selectSection, toggleSidebar, setSidebarOpen, setPreviewMode } =
  uiSlice.actions;

export default uiSlice.reducer;
