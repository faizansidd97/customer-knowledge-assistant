import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { userService } from "../../services/userService";

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await userService.getUsers(params);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchUserById = createAsyncThunk(
  "users/fetchUserById",
  async (id, { rejectWithValue }) => {
    try {
      return await userService.getUserById(id);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createUser = createAsyncThunk(
  "users/createUser",
  async (data, { rejectWithValue }) => {
    try {
      return await userService.createUser(data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateUser = createAsyncThunk(
  "users/updateUser",
  async ({ id, ...data }, { rejectWithValue }) => {
    try {
      return await userService.updateUser(id, data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteUser = createAsyncThunk(
  "users/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      await userService.deleteUser(id);
      return id; // return the deleted id so we can remove it from state
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const userSlice = createSlice({
  name: "users",
  initialState: {
    list:       [],
    selected:   null,
    total:      0,
    totalPages: 1,
    loading:    false,
    error:      null,
  },
  reducers: {
    clearSelected(state) {
      state.selected = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending   = (state) => { state.loading = true;  state.error = null; };
    const rejected  = (state, action) => { state.loading = false; state.error = action.payload ?? "An error occurred."; };

    builder
      // fetchUsers — handles both plain array and Spring Page responses
      .addCase(fetchUsers.pending, pending)
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        if (Array.isArray(payload)) {
          state.list       = payload;
          state.total      = payload.length;
          state.totalPages = 1;
        } else {
          state.list       = payload.content      ?? payload.data    ?? [];
          state.total      = payload.totalElements ?? payload.total   ?? state.list.length;
          state.totalPages = payload.totalPages    ?? Math.ceil(state.total / 10) ?? 1;
        }
      })
      .addCase(fetchUsers.rejected, rejected)

      // fetchUserById
      .addCase(fetchUserById.pending, pending)
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading  = false;
        state.selected = action.payload;
      })
      .addCase(fetchUserById.rejected, rejected)

      // createUser
      .addCase(createUser.pending, pending)
      .addCase(createUser.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) state.list.unshift(action.payload);
      })
      .addCase(createUser.rejected, rejected)

      // updateUser
      .addCase(updateUser.pending, pending)
      .addCase(updateUser.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload;
        if (updated) {
          const idx = state.list.findIndex((u) => u.id === updated.id);
          if (idx !== -1) state.list[idx] = updated;
          if (state.selected?.id === updated.id) state.selected = updated;
        }
      })
      .addCase(updateUser.rejected, rejected)

      // deleteUser
      .addCase(deleteUser.pending, pending)
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.loading = false;
        state.list    = state.list.filter((u) => u.id !== action.payload);
        if (state.selected?.id === action.payload) state.selected = null;
      })
      .addCase(deleteUser.rejected, rejected);
  },
});

export const { clearSelected, clearError } = userSlice.actions;
export default userSlice.reducer;
