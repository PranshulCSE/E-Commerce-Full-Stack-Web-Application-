import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getApiErrorPayload } from "@/lib/api";

const initialState = {
  isLoading: false,
  featureImageList: [],
};

export const getFeatureImages = createAsyncThunk(
  "common/getFeatureImages",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/api/common/feature/get");

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch feature images")
      );
    }
  }
);

export const addFeatureImage = createAsyncThunk(
  "common/addFeatureImage",
  async (image, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/common/feature/add", { image });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to add feature image")
      );
    }
  }
);

const commonSlice = createSlice({
  name: "commonSlice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getFeatureImages.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getFeatureImages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.featureImageList = action.payload?.data || [];
      })
      .addCase(getFeatureImages.rejected, (state) => {
        state.isLoading = false;
        state.featureImageList = [];
      })
      .addCase(addFeatureImage.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(addFeatureImage.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload?.data) {
          state.featureImageList.push(action.payload.data);
        }
      })
      .addCase(addFeatureImage.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

export default commonSlice.reducer;
