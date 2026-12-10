import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getApiErrorPayload } from "@/lib/api";

const initialState = {
  isAuthenticated: false,
  isLoading: true,
  isSubmitting: false,
  user: null,
};

export const registerUser = createAsyncThunk(
  "/auth/register",

  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/auth/register", formData);

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(
          error,
          "Unable to register. Please check your connection and try again."
        )
      );
    }
  }
);

export const loginUser = createAsyncThunk(
  "/auth/login",

  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/auth/login", formData);

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(
          error,
          "Unable to log in. Please check your connection and try again."
        )
      );
    }
  }
);

export const logoutUser = createAsyncThunk(
  "/auth/logout",

  async () => {
    try {
      const response = await api.post("/api/auth/logout", {});
      return response.data;
    } catch {
      return { success: true };
    } finally {
      sessionStorage.removeItem("filters");
      sessionStorage.removeItem("currentOrderId");
    }
  }
);

export const checkAuth = createAsyncThunk(
  "/auth/checkauth",

  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/api/auth/check-auth", {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Session check failed")
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isSubmitting = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(registerUser.rejected, (state) => {
        state.isSubmitting = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(loginUser.pending, (state) => {
        state.isSubmitting = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.user = action.payload?.success ? action.payload.user : null;
        state.isAuthenticated = Boolean(action.payload?.success);
      })
      .addCase(loginUser.rejected, (state) => {
        state.isSubmitting = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload?.success ? action.payload.user : null;
        state.isAuthenticated = Boolean(action.payload?.success);
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.isSubmitting = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.isLoading = false;
        state.isSubmitting = false;
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
