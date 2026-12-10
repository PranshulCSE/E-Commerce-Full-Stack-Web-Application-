import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getApiErrorPayload } from "@/lib/api";

const initialState = {
  isLoading: false,
  orderList: [],
  orderDetails: null,
};

export const getAllOrdersForAdmin = createAsyncThunk(
  "adminOrder/getAllOrdersForAdmin",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/api/admin/orders/get");

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch orders")
      );
    }
  }
);

export const getOrderDetailsForAdmin = createAsyncThunk(
  "adminOrder/getOrderDetailsForAdmin",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/admin/orders/details/${id}`);

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch order details")
      );
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  "adminOrder/updateOrderStatus",
  async ({ id, orderStatus }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/api/admin/orders/update/${id}`, {
        orderStatus,
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to update order status")
      );
    }
  }
);

const adminOrderSlice = createSlice({
  name: "adminOrderSlice",
  initialState,
  reducers: {
    resetOrderDetails: (state) => {
      state.orderDetails = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllOrdersForAdmin.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllOrdersForAdmin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orderList = action.payload?.data || [];
      })
      .addCase(getAllOrdersForAdmin.rejected, (state) => {
        state.isLoading = false;
        state.orderList = [];
      })
      .addCase(getOrderDetailsForAdmin.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getOrderDetailsForAdmin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orderDetails = action.payload?.data || null;
      })
      .addCase(getOrderDetailsForAdmin.rejected, (state) => {
        state.isLoading = false;
        state.orderDetails = null;
      })
      .addCase(updateOrderStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedOrder = action.payload?.data;
        if (updatedOrder) {
          state.orderDetails = updatedOrder;
          state.orderList = state.orderList.map((order) =>
            order._id === updatedOrder._id ? updatedOrder : order
          );
        }
      })
      .addCase(updateOrderStatus.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

export const { resetOrderDetails } = adminOrderSlice.actions;

export default adminOrderSlice.reducer;
