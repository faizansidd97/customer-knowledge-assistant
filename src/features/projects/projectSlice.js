import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { projectService } from "../../services/projectService";

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (_, { rejectWithValue }) => {
    try {
      return await projectService.getProjects();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchProjectById = createAsyncThunk(
  "projects/fetchProjectById",
  async (id, { rejectWithValue }) => {
    try {
      return await projectService.getProjectById(id);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createProject = createAsyncThunk(
  "projects/createProject",
  async (data, { rejectWithValue }) => {
    try {
      return await projectService.createProject(data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateProject = createAsyncThunk(
  "projects/updateProject",
  async ({ id, ...data }, { rejectWithValue }) => {
    try {
      return await projectService.updateProject(id, data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteProject = createAsyncThunk(
  "projects/deleteProject",
  async (id, { rejectWithValue }) => {
    try {
      await projectService.deleteProject(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const projectSlice = createSlice({
  name: "projects",
  initialState: {
    list:     [],
    selected: null,
    loading:  false,
    error:    null,
  },
  reducers: {
    clearSelected(state) { state.selected = null; },
    clearError(state)    { state.error    = null; },
  },
  extraReducers: (builder) => {
    const pending  = (state) => { state.loading = true;  state.error = null; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload ?? "An error occurred."; };

    builder
      .addCase(fetchProjects.pending, pending)
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        state.list = Array.isArray(payload) ? payload : (payload.content ?? payload.data ?? []);
      })
      .addCase(fetchProjects.rejected, rejected)

      .addCase(fetchProjectById.pending, pending)
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.loading  = false;
        state.selected = action.payload;
      })
      .addCase(fetchProjectById.rejected, rejected)

      .addCase(createProject.pending, pending)
      .addCase(createProject.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) state.list.unshift(action.payload);
      })
      .addCase(createProject.rejected, rejected)

      .addCase(updateProject.pending, pending)
      .addCase(updateProject.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload;
        if (updated) {
          const idx = state.list.findIndex((p) => p.id === updated.id);
          if (idx !== -1) state.list[idx] = updated;
          if (state.selected?.id === updated.id) state.selected = updated;
        }
      })
      .addCase(updateProject.rejected, rejected)

      .addCase(deleteProject.pending, pending)
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.loading = false;
        state.list    = state.list.filter((p) => p.id !== action.payload);
        if (state.selected?.id === action.payload) state.selected = null;
      })
      .addCase(deleteProject.rejected, rejected);
  },
});

export const { clearSelected, clearError } = projectSlice.actions;
export default projectSlice.reducer;
