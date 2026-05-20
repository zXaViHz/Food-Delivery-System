import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import cartReducer from "../features/cart/cartSlice.js";
import ownerRestaurantReducer from "../features/restaurant/restaurantSlice.js";
import restaurantReducer from "../features/restaurants/restaurantSlice.js";
import orderReducer from "../features/orders/orderSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    ownerRestaurant: ownerRestaurantReducer,
    restaurants: restaurantReducer,
    orders: orderReducer,
  },
});
