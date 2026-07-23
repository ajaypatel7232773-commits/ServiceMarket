import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { customerLogin } from '../../services/api';
import { getToken, setToken, clearToken } from '../../utils/auth';

export const loginCustomer = createAsyncThunk(
  'auth/loginCustomer',
  async ({ mobile, password }, { rejectWithValue }) => {
    try {
      const data = await customerLogin(mobile, password);
      if (!data.success || !data.token) {
        return rejectWithValue(data.message || 'Login failed');
      }
      return { token: data.token, user: data.user ?? null };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Login failed'
      );
    }
  }
);

const initialState = {
  token: getToken(),
  user: null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.error = null;
      clearToken();
    },
    updateUser(state, action) {
      if (action.payload) state.user = { ...state.user, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loginCustomer.pending, (state) => {
      state.loading = true;
      state.error = null;
    }).addCase(loginCustomer.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.token = action.payload.token;
      state.user = action.payload.user;
      setToken(action.payload.token);
    }).addCase(loginCustomer.rejected, (state, action) => {
      state.loading = false;
      const p = action.payload;
      state.error = typeof p === 'string' ? p : (p?.message || (p && String(p)) || 'Login failed');
    });
  },
});

export const { logout, updateUser } = authSlice.actions;
export default authSlice.reducer;
