import { createSlice } from "@reduxjs/toolkit";

const CART_STORAGE_KEY = "foodDeliveryCart";

const calculateTotalAmount = (items) => {
  return items.reduce((total, item) => total + Number(item.price || 0) * Number(item.quantity || 0), 0);
};

const loadCart = () => {
  try {
    const rawCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!rawCart) {
      return {
        restaurantId: null,
        restaurantName: "",
        items: [],
        totalAmount: 0,
        warning: null,
      };
    }

    const parsedCart = JSON.parse(rawCart);
    const items = parsedCart.items || [];

    return {
      restaurantId: parsedCart.restaurantId || null,
      restaurantName: parsedCart.restaurantName || "",
      items,
      totalAmount: calculateTotalAmount(items),
      warning: null,
    };
  } catch {
    localStorage.removeItem(CART_STORAGE_KEY);
    return {
      restaurantId: null,
      restaurantName: "",
      items: [],
      totalAmount: 0,
      warning: null,
    };
  }
};

const saveCart = (state) => {
  localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify({
      restaurantId: state.restaurantId,
      restaurantName: state.restaurantName,
      items: state.items,
    })
  );
};

const resetCart = (state) => {
  state.restaurantId = null;
  state.restaurantName = "";
  state.items = [];
  state.totalAmount = 0;
};

const cartSlice = createSlice({
  name: "cart",
  initialState: loadCart(),
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      const differentRestaurant = state.restaurantId && state.restaurantId !== item.restaurantId;

      if (differentRestaurant) {
        resetCart(state);
        state.warning = "Gio hang cu da duoc xoa vi ban chon mon tu nha hang khac.";
      } else {
        state.warning = null;
      }

      state.restaurantId = item.restaurantId;
      state.restaurantName = item.restaurantName || state.restaurantName;

      const existingItem = state.items.find((cartItem) => cartItem.menuItemId === item.menuItemId);

      if (existingItem) {
        existingItem.quantity += item.quantity || 1;
      } else {
        state.items.push({
          menuItemId: item.menuItemId,
          name: item.name,
          price: item.price,
          imageUrl: item.imageUrl,
          category: item.category,
          quantity: item.quantity || 1,
        });
      }

      state.totalAmount = calculateTotalAmount(state.items);
      saveCart(state);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.menuItemId !== action.payload);

      if (state.items.length === 0) {
        resetCart(state);
      } else {
        state.totalAmount = calculateTotalAmount(state.items);
      }

      state.warning = null;
      saveCart(state);
    },
    updateQuantity: (state, action) => {
      const { menuItemId, quantity } = action.payload;

      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.menuItemId !== menuItemId);
      } else {
        const item = state.items.find((cartItem) => cartItem.menuItemId === menuItemId);

        if (item) {
          item.quantity = quantity;
        }
      }

      if (state.items.length === 0) {
        resetCart(state);
      } else {
        state.totalAmount = calculateTotalAmount(state.items);
      }

      state.warning = null;
      saveCart(state);
    },
    clearCart: (state) => {
      resetCart(state);
      state.warning = null;
      localStorage.removeItem(CART_STORAGE_KEY);
    },
    clearCartWarning: (state) => {
      state.warning = null;
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, clearCartWarning } = cartSlice.actions;
export default cartSlice.reducer;
