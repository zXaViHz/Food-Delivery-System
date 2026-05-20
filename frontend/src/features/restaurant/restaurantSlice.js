import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { restaurantApi } from "../../api/restaurantApi.js";

const getErrorMessage = (error) => {
  return error.response?.data?.message || error.message || "Co loi xay ra. Vui long thu lai.";
};

const unwrapApiData = (response) => response.data?.data || response.data;

const initialState = {
  restaurant: null,
  restaurants: [],
  menu: [],
  loading: false,
  saving: false,
  error: null,
};

export const fetchOwnerRestaurant = createAsyncThunk(
  "ownerRestaurant/fetchOwnerRestaurant",
  async (_, { rejectWithValue }) => {
    try {
      const response = await restaurantApi.getOwnerRestaurants();
      const restaurants = unwrapApiData(response);
      const restaurant = Array.isArray(restaurants) ? restaurants[0] || null : restaurants;

      return {
        restaurants: Array.isArray(restaurants) ? restaurants : restaurant ? [restaurant] : [],
        restaurant,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const addMenuItem = createAsyncThunk(
  "ownerRestaurant/addMenuItem",
  async ({ restaurantId, payload }, { rejectWithValue }) => {
    try {
      const response = await restaurantApi.addMenuItem(restaurantId, payload);
      return unwrapApiData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateMenuItem = createAsyncThunk(
  "ownerRestaurant/updateMenuItem",
  async ({ restaurantId, menuItemId, payload }, { rejectWithValue }) => {
    try {
      const response = await restaurantApi.updateMenuItem(restaurantId, menuItemId, payload);
      return unwrapApiData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const restaurantSlice = createSlice({
  name: "ownerRestaurant",
  initialState,
  reducers: {
    clearRestaurantError: (state) => {
      state.error = null;
    },
    setCurrentRestaurant: (state, action) => {
      state.restaurant = action.payload;
      state.menu = action.payload?.menu || [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOwnerRestaurant.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOwnerRestaurant.fulfilled, (state, action) => {
        state.loading = false;
        state.restaurants = action.payload.restaurants;
        state.restaurant = action.payload.restaurant;
        state.menu = action.payload.restaurant?.menu || [];
      })
      .addCase(fetchOwnerRestaurant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addMenuItem.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(addMenuItem.fulfilled, (state, action) => {
        state.saving = false;
        state.restaurant = action.payload;
        state.menu = action.payload?.menu || [];
      })
      .addCase(addMenuItem.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateMenuItem.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateMenuItem.fulfilled, (state, action) => {
        state.saving = false;
        state.restaurant = action.payload;
        state.menu = action.payload?.menu || [];
      })
      .addCase(updateMenuItem.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { clearRestaurantError, setCurrentRestaurant } = restaurantSlice.actions;
export default restaurantSlice.reducer;
