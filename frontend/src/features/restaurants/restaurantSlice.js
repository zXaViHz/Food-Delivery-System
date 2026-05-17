import { createSlice } from "@reduxjs/toolkit";

const restaurantSlice = createSlice({
  name: "restaurants",
  initialState: {
    items: [],
    currentRestaurant: null,
    loading: false,
    error: null,
  },
  reducers: {
    setRestaurants: (state, action) => {
      state.items = action.payload;
    },
    setCurrentRestaurant: (state, action) => {
      state.currentRestaurant = action.payload;
    },
  },
});

export const { setRestaurants, setCurrentRestaurant } = restaurantSlice.actions;
export default restaurantSlice.reducer;
