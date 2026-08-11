import { configureStore, createSlice } from '@reduxjs/toolkit';

// Logic for Auth
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),
  },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.clear();
    },
  },
});

// Both names exported to support both 'logout' and 'logOut' imports
export const { setCredentials, logout } = authSlice.actions;
export const logOut = logout; 

// The Actual Store
export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
  },
});

export default store;