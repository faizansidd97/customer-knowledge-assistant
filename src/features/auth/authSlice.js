import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authService } from "../../services/authService";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// ─── Initial state (hydrated from localStorage) ───────────────────────────────

const initialState = {
  /**
   * Authenticated user shape: { username: string, role: string }
   * Sourced from localStorage on page reload.
   */
  user:            readStoredUser(),
  token:           localStorage.getItem("token") ?? null,
  isAuthenticated: Boolean(localStorage.getItem("token")),
  loading:         false,
  error:           null,
};

// ─── Async thunks ─────────────────────────────────────────────────────────────

/**
 * Login — POST /api/auth/login
 * Response: { token, username, role }
 */
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Register — POST /api/auth/register
 * Response: varies (201 / { message })
 */
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.register(payload);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Fetch authenticated user profile — GET /api/users/me
 * Also exported as fetchUserProfile for backward compatibility.
 */
export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      return await authService.getCurrentUser();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Alias kept so any existing component importing fetchUserProfile still compiles.
export const fetchUserProfile = fetchCurrentUser;

// ─── Slice ────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /**
     * Clears the Redux auth state and wipes localStorage.
     * Used by Navbar logout button and the 401 auto-redirect fallback.
     */
    logoutUser(state) {
      state.user            = null;
      state.token           = null;
      state.isAuthenticated = false;
      state.error           = null;
      clearSession();
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── loginUser ──────────────────────────────────────────────────────────
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error   = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        // API returns: { token: string, username: string, role: string }
        const { token, username, role } = action.payload;
        const user = { username, role };

        state.loading         = false;
        state.token           = token;
        state.user            = user;
        state.isAuthenticated = true;
        state.error           = null;

        persistSession(token, user);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error   = action.payload ?? "Login failed. Please try again.";
      })

      // ── registerUser ───────────────────────────────────────────────────────
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error   = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
        state.error   = null;
        // Registration does not log the user in automatically; they are
        // redirected to /login to authenticate with their new credentials.
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error   = action.payload ?? "Registration failed. Please try again.";
      })

      // ── fetchCurrentUser ───────────────────────────────────────────────────
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload;
        localStorage.setItem("user", JSON.stringify(action.payload));
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.error   = action.payload ?? null;
      });
  },
});

export const { logoutUser, clearError } = authSlice.actions;
export default authSlice.reducer;
