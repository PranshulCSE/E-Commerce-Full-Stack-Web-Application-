import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getApiErrorPayload } from "@/lib/api";

const initialState = {
  isLoading: false,
  orderId: null,
  orderList: [],
  orderDetails: null,
};

export const createNewOrder = createAsyncThunk(
  "shopOrder/createNewOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/shop/order/create", orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Order creation failed")
      );
    }
  }
);

export const getAllOrdersByUserId = createAsyncThunk(
  "shopOrder/getAllOrdersByUserId",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/api/shop/order/list");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch orders")
      );
    }
  }
);

export const getOrderDetails = createAsyncThunk(
  "shopOrder/getOrderDetails",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/shop/order/details/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getApiErrorPayload(error, "Failed to fetch order")
      );
    }
  }
);

const shoppingOrderSlice = createSlice({
  name: "shoppingOrder",
  initialState,
  reducers: {
    resetOrderDetails: (state) => {
      state.orderDetails = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createNewOrder.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createNewOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orderId = action.payload?.orderId || null;
        if (action.payload?.orderId) {
          sessionStorage.setItem(
            "currentOrderId",
            JSON.stringify(action.payload.orderId)
          );
        }
      })
      .addCase(createNewOrder.rejected, (state) => {
        state.isLoading = false;
        state.orderId = null;
      })
      .addCase(getAllOrdersByUserId.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllOrdersByUserId.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orderList = action.payload?.data || [];
      })
      .addCase(getAllOrdersByUserId.rejected, (state) => {
        state.isLoading = false;
        state.orderList = [];
      })
      .addCase(getOrderDetails.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getOrderDetails.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orderDetails = action.payload?.data || null;
      })
      .addCase(getOrderDetails.rejected, (state) => {
        state.isLoading = false;
        state.orderDetails = null;
      })
      .addMatcher(
        (action) => action.type.startsWith("/auth/logout/"),
        (state) => {
          state.isLoading = false;
          state.orderId = null;
          state.orderList = [];
          state.orderDetails = null;
        }
      );
  },
});

export const { resetOrderDetails } = shoppingOrderSlice.actions;
export default shoppingOrderSlice.reducer;
