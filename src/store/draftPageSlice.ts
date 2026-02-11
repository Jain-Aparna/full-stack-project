import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Page, Section, SectionType } from "@/lib/schemas";
import { v4 as uuid } from "uuid";

interface DraftPageState {
  page: Page | null;
  isDirty: boolean;
}

const initialState: DraftPageState = {
  page: null,
  isDirty: false,
};

// ── Persistence helpers ──
const STORAGE_KEY = "page-studio-draft";

export function loadDraftFromStorage(): Page | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveDraftToStorage(page: Page) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(page));
}

export function clearDraftFromStorage() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

const draftPageSlice = createSlice({
  name: "draftPage",
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<Page>) {
      state.page = action.payload;
      state.isDirty = false;
    },
    updateTitle(state, action: PayloadAction<string>) {
      if (state.page) {
        state.page.title = action.payload;
        state.isDirty = true;
      }
    },
    addSection(
      state,
      action: PayloadAction<{ type: SectionType; props: Record<string, unknown>; index?: number }>
    ) {
      if (!state.page) return;
      const newSection: Section = {
        id: uuid(),
        type: action.payload.type,
        props: action.payload.props,
      };
      if (action.payload.index !== undefined) {
        state.page.sections.splice(action.payload.index, 0, newSection);
      } else {
        state.page.sections.push(newSection);
      }
      state.isDirty = true;
    },
    removeSection(state, action: PayloadAction<string>) {
      if (!state.page) return;
      state.page.sections = state.page.sections.filter(
        (s) => s.id !== action.payload
      );
      state.isDirty = true;
    },
    reorderSections(
      state,
      action: PayloadAction<{ fromIndex: number; toIndex: number }>
    ) {
      if (!state.page) return;
      const { fromIndex, toIndex } = action.payload;
      const sections = state.page.sections;
      const [moved] = sections.splice(fromIndex, 1);
      sections.splice(toIndex, 0, moved);
      state.isDirty = true;
    },
    updateSectionProps(
      state,
      action: PayloadAction<{
        sectionId: string;
        props: Record<string, unknown>;
      }>
    ) {
      if (!state.page) return;
      const section = state.page.sections.find(
        (s) => s.id === action.payload.sectionId
      );
      if (section) {
        section.props = { ...section.props, ...action.payload.props };
        state.isDirty = true;
      }
    },
    updateSectionType(
      state,
      action: PayloadAction<{ sectionId: string; type: SectionType }>
    ) {
      if (!state.page) return;
      const section = state.page.sections.find(
        (s) => s.id === action.payload.sectionId
      );
      if (section) {
        section.type = action.payload.type;
        state.isDirty = true;
      }
    },
    markClean(state) {
      state.isDirty = false;
    },
  },
});

export const {
  setPage,
  updateTitle,
  addSection,
  removeSection,
  reorderSections,
  updateSectionProps,
  updateSectionType,
  markClean,
} = draftPageSlice.actions;

export default draftPageSlice.reducer;
