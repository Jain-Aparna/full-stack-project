import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import type { Page } from "@/lib/schemas";

export interface PublishVersion {
  version: string;
  snapshot: Page;
  timestamp: string;
  changelog: string;
}

interface PublishState {
  versions: PublishVersion[];
  currentVersion: string | null;
  isPublishing: boolean;
  error: string | null;
  lastPublished: string | null;
}

const initialState: PublishState = {
  versions: [],
  currentVersion: null,
  isPublishing: false,
  error: null,
  lastPublished: null,
};

// ── Async thunk for publish ──
export const publishDraft = createAsyncThunk(
  "publish/publishDraft",
  async (
    { page, changelog }: { page: Page; changelog: string },
    { getState }
  ) => {
    const state = getState() as { publish: PublishState };
    const response = await fetch("/api/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page,
        changelog,
        currentVersion: state.publish.currentVersion,
      }),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Publish failed");
    }
    return (await response.json()) as PublishVersion;
  }
);

const publishSlice = createSlice({
  name: "publish",
  initialState,
  reducers: {
    loadVersions(state, action: PayloadAction<PublishVersion[]>) {
      state.versions = action.payload;
      if (action.payload.length > 0) {
        state.currentVersion = action.payload[action.payload.length - 1].version;
      }
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(publishDraft.pending, (state) => {
        state.isPublishing = true;
        state.error = null;
      })
      .addCase(publishDraft.fulfilled, (state, action) => {
        state.isPublishing = false;
        state.versions.push(action.payload);
        state.currentVersion = action.payload.version;
        state.lastPublished = action.payload.timestamp;
      })
      .addCase(publishDraft.rejected, (state, action) => {
        state.isPublishing = false;
        state.error = action.error.message ?? "Unknown error";
      });
  },
});

export const { loadVersions, clearError } = publishSlice.actions;
export default publishSlice.reducer;
