import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api, { getApiErrorPayload } from "@/lib/api";

const initialState = {
  isLoading: false,
  addressList: [],
};

export const addNewAddress = createAsyncThunk(
  "addresses/addNewAddress",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/shop/address/add", formData);

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to add address")
      );
    }
  }
);

export const fetchAllAddresses = createAsyncThunk(
  "addresses/fetchAllAddresses",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/api/shop/address/get");

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch addresses")
      );
    }
  }
);

export const editAddress = createAsyncThunk(
  "addresses/editAddress",
  async ({ addressId, formData }, { rejectWithValue }) => {
    try {
      const response = await api.put(
        `/api/shop/address/update/${addressId}`,
        formData
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to update address")
      );
    }
  }
);

export const editaAddress = editAddress;

export const deleteAddress = createAsyncThunk(
  "addresses/deleteAddress",
  async ({ addressId }, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/api/shop/address/delete/${addressId}`
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to delete address")
      );
    }
  }
);

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addNewAddress.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(addNewAddress.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(addNewAddress.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(fetchAllAddresses.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAllAddresses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addressList = action.payload?.data || [];
      })
      .addCase(fetchAllAddresses.rejected, (state) => {
        state.isLoading = false;
        state.addressList = [];
      })
      .addCase(editAddress.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(editAddress.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(editAddress.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(deleteAddress.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteAddress.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(deleteAddress.rejected, (state) => {
        state.isLoading = false;
      })
      .addMatcher(
        (action) => action.type.startsWith("/auth/logout/"),
        (state) => {
          state.isLoading = false;
          state.addressList = [];
        }
      );
  },
});

export default addressSlice.reducer;
