import { createSlice } from "@reduxjs/toolkit";

const orderSlice = createSlice({
  name: "orders",
  initialState: {
    myOrders: [],
    currentOrder: null,
  },
  reducers: {
    setMyOrders: (state, action) => {
      state.myOrders = action.payload;
    },
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
    },
  },
});

export const { setMyOrders, setCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
