import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getCustomerServices } from '../../services/api';
import _get from 'lodash/get';

export const fetchServices = createAsyncThunk(
  'service/fetchServices',
  async (_, { rejectWithValue }) => {
    try {
      const res = await getCustomerServices();
      return res?.data ?? res?.services ?? [];
    } catch (err) {
      return rejectWithValue(_get(err, 'response.data.message', _get(err, 'message', 'Failed to fetch services')));
    }
  }
);

const initialState = {
  list: [],
  loading: false,
  error: null,
};

const serviceSlice = createSlice({
  name: 'service',
  initialState,
  reducers: {
    clearServiceError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchServices.pending, (state) => {
      state.loading = true;
      state.error = null;
    }).addCase(fetchServices.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.list = action.payload ?? [];
    }).addCase(fetchServices.rejected, (state, action) => {
      state.loading = false;
      const p = action.payload;
      state.error = typeof p === 'string' ? p : (p?.message || (p && String(p)) || 'Failed to fetch services');
    });
  },
});

export const { clearServiceError } = serviceSlice.actions;
export default serviceSlice.reducer;
