import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api, { getApiErrorPayload } from "@/lib/api";

const initialState = {
  isLoading: false,
  isSubmitting: false,
  reviews: [],
  error: null,
};

export const addReview = createAsyncThunk(
  "shopReview/addReview",
  async (formdata, { rejectWithValue }) => {
    try {
      const res = await api.post(
        `/api/shop/review/${formdata.productId}/reviews`,
        formdata
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(getApiErrorPayload(err, "Failed to add review"));
    }
  }
);

export const getReviews = createAsyncThunk(
  "shopReview/getReviews",
  async (productId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/api/shop/review/${productId}/reviews`);

      return res.data?.data || [];
    } catch (err) {
      return rejectWithValue(
        getApiErrorPayload(err, "Failed to fetch reviews")
      );
    }
  }
);

const reviewSlice = createSlice({
  name: "shopReview",
  initialState,
  reducers: {
    clearReviews: (state) => {
      state.reviews = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getReviews.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getReviews.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reviews = action.payload || [];
      })
      .addCase(getReviews.rejected, (state, action) => {
        state.isLoading = false;
        state.reviews = [];
        state.error = action.payload?.message || action.payload;
      })
      .addCase(addReview.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(addReview.fulfilled, (state, action) => {
        state.isSubmitting = false;
        if (action.payload?.success && action.payload?.data) {
          state.reviews.unshift(action.payload.data);
        }
      })
      .addCase(addReview.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload?.message || action.payload;
      });
  },
});

export const { clearReviews } = reviewSlice.actions;
export default reviewSlice.reducer;