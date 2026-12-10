import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api, { getApiErrorPayload } from "@/lib/api";

export const fetchRecommendations = createAsyncThunk(
  "recommendations/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/api/recommendations");
      return res.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to load recommendations")
      );
    }
  }
);

const recommendationSlice = createSlice({
  name: "recommendations",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecommendations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecommendations.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.data || [];
      })
      .addCase(fetchRecommendations.rejected, (state, action) => {
        state.loading = false;
        state.items = [];
        state.error = action.payload?.message || "Failed to load recommendations";
      })
      .addMatcher(
        (action) => action.type.startsWith("/auth/logout/"),
        (state) => {
          state.items = [];
          state.loading = false;
          state.error = null;
        }
      );
  },
});

export default recommendationSlice.reducer;