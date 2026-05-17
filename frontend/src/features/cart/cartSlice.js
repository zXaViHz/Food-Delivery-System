import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    restaurantId: null,
    items: [],
  },
  reducers: {
    addItem: (state, action) => {
      state.restaurantId = action.payload.restaurantId;
      state.items.push(action.payload);
    },
    clearCart: (state) => {
      state.restaurantId = null;
      state.items = [];
    },
  },
});

export const { addItem, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
