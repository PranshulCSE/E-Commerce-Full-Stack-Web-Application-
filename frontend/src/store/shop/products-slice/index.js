import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getApiErrorPayload } from "@/lib/api";

const initialState = {
  isLoading: false,
  isDetailsLoading: false,
  productList: [],
  productDetails: null,
  similarProducts: [],
  error: null,
};

export const getSimilarProducts = createAsyncThunk(
  "shopProducts/getSimilarProducts",
  async ({ category, productId }, { rejectWithValue }) => {
    try {
      const query = new URLSearchParams({
        ...(category ? { category } : {}),
        ...(productId ? { productId } : {}),
      });
      const res = await api.get(`/api/shop/products/similar?${query}`);
      return res.data?.data || [];
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch similar products")
      );
    }
  }
);

export const fetchAllFilteredProducts = createAsyncThunk(
  "shopProducts/fetchAllFilteredProducts",
  async ({ filterParams = {}, sortParams } = {}, { rejectWithValue }) => {
    try {
      const query = new URLSearchParams();
      Object.entries(filterParams || {}).forEach(([key, value]) => {
        if (Array.isArray(value) && value.length > 0) {
          query.set(key, value.join(","));
        } else if (typeof value === "string" && value.trim()) {
          query.set(key, value);
        }
      });
      if (sortParams) {
        query.set("sortBy", sortParams);
      }

      const result = await api.get(`/api/shop/products/get?${query}`);

      return result?.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch products")
      );
    }
  }
);

export const fetchProductDetails = createAsyncThunk(
  "shopProducts/fetchProductDetails",
  async (id, { rejectWithValue }) => {
    try {
      const result = await api.get(`/api/shop/products/get/${id}`);

      return result?.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch product details")
      );
    }
  }
);

const shoppingProductSlice = createSlice({
  name: "shoppingProducts",
  initialState,
  reducers: {
    setProductDetails: (state) => {
      state.productDetails = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllFilteredProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllFilteredProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.productList = action.payload?.data || [];
      })
      .addCase(fetchAllFilteredProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.productList = [];
        state.error = action.payload?.message || action.error?.message;
      })
      .addCase(fetchProductDetails.pending, (state) => {
        state.isDetailsLoading = true;
        state.error = null;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.isDetailsLoading = false;
        state.productDetails = action.payload?.data || null;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.isDetailsLoading = false;
        state.productDetails = null;
        state.error = action.payload?.message || action.error?.message;
      })
      .addCase(getSimilarProducts.pending, (state) => {
        state.similarProducts = [];
      })
      .addCase(getSimilarProducts.fulfilled, (state, action) => {
        state.similarProducts = action.payload || [];
      })
      .addCase(getSimilarProducts.rejected, (state) => {
        state.similarProducts = [];
      });
  },
});

export const { setProductDetails } = shoppingProductSlice.actions;
export default shoppingProductSlice.reducer;