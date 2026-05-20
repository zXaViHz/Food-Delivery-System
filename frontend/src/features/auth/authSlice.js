import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authApi } from "../../api/authApi.js";

const getErrorMessage = (error) => {
  return error.response?.data?.message || error.message || "Co loi xay ra. Vui long thu lai.";
};

const unwrapApiData = (response) => {
  return response.data?.data || response.data;
};

const persistAuth = (payload) => {
  if (payload?.accessToken) {
    localStorage.setItem("accessToken", payload.accessToken);
  }

  if (payload?.user) {
    localStorage.setItem("authUser", JSON.stringify(payload.user));
  }
};

const clearPersistedAuth = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("authUser");
};

const loadPersistedUser = () => {
  try {
    const rawUser = localStorage.getItem("authUser");
    return rawUser ? JSON.parse(rawUser) : null;
  } catch {
    localStorage.removeItem("authUser");
    return null;
  }
};

export const login = createAsyncThunk("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const response = await authApi.login(credentials);
    const payload = unwrapApiData(response);
    persistAuth(payload);
    return payload;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const register = createAsyncThunk("auth/register", async (formData, { rejectWithValue }) => {
  try {
    const response = await authApi.register(formData);
    const payload = unwrapApiData(response);
    persistAuth(payload);
    return payload;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  clearPersistedAuth();
  return true;
});

const initialState = {
  user: loadPersistedUser(),
  token: localStorage.getItem("accessToken"),
  isAuthenticated: Boolean(localStorage.getItem("accessToken")),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    setCurrentUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(state.token);
      localStorage.setItem("authUser", JSON.stringify(action.payload));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.accessToken;
        state.isAuthenticated = Boolean(action.payload.accessToken);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user || action.payload;
        state.token = action.payload.accessToken || null;
        state.isAuthenticated = Boolean(action.payload.accessToken);
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
      });
  },
});

export const { clearAuthError, setCurrentUser } = authSlice.actions;
export default authSlice.reducer;
