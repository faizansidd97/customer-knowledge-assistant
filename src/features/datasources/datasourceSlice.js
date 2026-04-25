import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { datasourceService } from "../../services/datasourceService";

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchDatasources = createAsyncThunk(
  "datasources/fetchDatasources",
  async (_, { rejectWithValue }) => {
    try {
      return await datasourceService.getDatasources();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchDatasourceById = createAsyncThunk(
  "datasources/fetchDatasourceById",
  async (id, { rejectWithValue }) => {
    try {
      return await datasourceService.getDatasourceById(id);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createDatasource = createAsyncThunk(
  "datasources/createDatasource",
  async (data, { rejectWithValue }) => {
    try {
      return await datasourceService.createDatasource(data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateDatasource = createAsyncThunk(
  "datasources/updateDatasource",
  async ({ id, ...data }, { rejectWithValue }) => {
    try {
      return await datasourceService.updateDatasource(id, data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteDatasource = createAsyncThunk(
  "datasources/deleteDatasource",
  async (id, { rejectWithValue }) => {
    try {
      await datasourceService.deleteDatasource(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const datasourceSlice = createSlice({
  name: "datasources",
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
      .addCase(fetchDatasources.pending, pending)
      .addCase(fetchDatasources.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        state.list = Array.isArray(payload) ? payload : (payload.content ?? payload.data ?? []);
      })
      .addCase(fetchDatasources.rejected, rejected)

      .addCase(fetchDatasourceById.pending, pending)
      .addCase(fetchDatasourceById.fulfilled, (state, action) => {
        state.loading  = false;
        state.selected = action.payload;
      })
      .addCase(fetchDatasourceById.rejected, rejected)

      .addCase(createDatasource.pending, pending)
      .addCase(createDatasource.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) state.list.unshift(action.payload);
      })
      .addCase(createDatasource.rejected, rejected)

      .addCase(updateDatasource.pending, pending)
      .addCase(updateDatasource.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload;
        if (updated) {
          const idx = state.list.findIndex((d) => d.id === updated.id);
          if (idx !== -1) state.list[idx] = updated;
          if (state.selected?.id === updated.id) state.selected = updated;
        }
      })
      .addCase(updateDatasource.rejected, rejected)

      .addCase(deleteDatasource.pending, pending)
      .addCase(deleteDatasource.fulfilled, (state, action) => {
        state.loading = false;
        state.list    = state.list.filter((d) => d.id !== action.payload);
        if (state.selected?.id === action.payload) state.selected = null;
      })
      .addCase(deleteDatasource.rejected, rejected);
  },
});

export const { clearSelected, clearError } = datasourceSlice.actions;
export default datasourceSlice.reducer;
