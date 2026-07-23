import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import _get from 'lodash/get';
import { getCustomerBookings, createCustomerBooking, createBookingOrder, verifyBookingPayment, cancelCustomerBooking } from '../../services/api';

export const fetchBookings = createAsyncThunk('bookings/fetchBookings', async (params, { rejectWithValue }) => {
  try {
    const res = await getCustomerBookings(params);
    return _get(res, 'data', '') ?? _get(res, 'bookings', []) ?? [];
  } catch (err) {
    return rejectWithValue(_get(err, 'response.data.message', _get(err, 'message', 'Failed to fetch bookings')));
  }
});

export const createBooking = createAsyncThunk('bookings/createBooking', async (payload, { rejectWithValue }) => {
  try {
    const res = await createCustomerBooking(payload);
    if (!_get(res, 'success') || !_get(res, 'data')) {
      return rejectWithValue(_get(res, 'message', 'Failed to create booking'));
    }
    return res.data;
  } catch (err) {
    return rejectWithValue(_get(err, 'response.data.message', _get(err, 'message', 'Failed to create booking')));
  }
});

export const createOrderForBooking = createAsyncThunk('bookings/createOrder', async (bookingId, { rejectWithValue }) => {
  try {
    const res = await createBookingOrder(bookingId);
    if (!_get(res, 'success') || !_get(res, 'data')) {
      return rejectWithValue(_get(res, 'message', 'Failed to create order'));
    }
    return { bookingId, ...res.data };
  } catch (err) {
    return rejectWithValue(_get(err, 'response.data.message', _get(err, 'message', 'Failed to create order')));
  }
});

export const verifyPaymentForBooking = createAsyncThunk('bookings/verifyPayment', async ({ bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature }, { rejectWithValue }) => {
  try {
    const res = await verifyBookingPayment(bookingId, {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });
    if (!_get(res, 'success')) {
      return rejectWithValue(_get(res, 'message', 'Payment verification failed'));
    }
    return res.data;
  } catch (err) {
    return rejectWithValue(_get(err, 'response.data.message', _get(err, 'message', 'Payment verification failed')));
  }
});

export const cancelBooking = createAsyncThunk('bookings/cancelBooking', async (bookingId, { rejectWithValue }) => {
  try {
    const res = await cancelCustomerBooking(bookingId);
    if (!_get(res, 'success') || !_get(res, 'data')) {
      return rejectWithValue(_get(res, 'message', 'Failed to cancel booking'));
    }
    return res.data;
  } catch (err) {
    return rejectWithValue(_get(err, 'response.data.message', _get(err, 'message', 'Failed to cancel booking')));
  }
});

const initialState = {
  list: [],
  loading: false,
  error: null,
  createLoading: false,
  createError: null,
  payLoadingId: null,
  payError: null,
};

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    upsertBookingFromSocket(state, action) {
      const booking = action.payload;
      if (!booking || !booking._id) return;
      const idx = state.list.findIndex((b) => b._id === booking._id);
      if (idx !== -1) {
        state.list[idx] = { ...state.list[idx], ...booking };
      } else {
        state.list = [booking, ...state.list];
      }
    },
    clearBookingsError(state) {
      state.error = null;
    },
    clearCreateError(state) {
      state.createError = null;
    },
    clearPayError(state) {
      state.payError = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBookings.pending, (state) => {
      state.loading = true;
      state.error = null;
    }).addCase(fetchBookings.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;
      state.list = action.payload ?? [];
    }).addCase(fetchBookings.rejected, (state, action) => {
      state.loading = false;
      const p = action.payload;
      state.error = typeof p === 'string' ? p : (_get(p, 'message') || (p && String(p)) || 'Failed to fetch bookings');
    }).addCase(createBooking.pending, (state) => {
      state.createLoading = true;
      state.createError = null;
    }).addCase(createBooking.fulfilled, (state, action) => {
      state.createLoading = false;
      state.createError = null;
      state.list = [action.payload, ...state.list];
    }).addCase(createBooking.rejected, (state, action) => {
      state.createLoading = false;
      const p = action.payload;
      state.createError = typeof p === 'string' ? p : (_get(p, 'message') || (p && String(p)) || 'Failed to create booking');
    }).addCase(createOrderForBooking.pending, (state, action) => {
      state.payLoadingId = action.meta.arg;
      state.payError = null;
    }).addCase(createOrderForBooking.fulfilled, (state) => {
      state.payLoadingId = null;
    }).addCase(createOrderForBooking.rejected, (state, action) => {
      state.payLoadingId = null;
      const p = action.payload;
      state.payError = typeof p === 'string' ? p : (_get(p, 'message') || (p && String(p)) || 'Failed to create order');
    }).addCase(verifyPaymentForBooking.pending, (state) => {
      state.payError = null;
    }).addCase(verifyPaymentForBooking.fulfilled, (state, action) => {
      const updated = action.payload;
      const idx = state.list.findIndex((b) => b._id === updated._id);
      if (idx !== -1) {
        state.list[idx] = updated;
      }
    }).addCase(verifyPaymentForBooking.rejected, (state, action) => {
      const p = action.payload;
      state.payError = typeof p === 'string' ? p : (_get(p, 'message') || (p && String(p)) || 'Payment verification failed');
    }).addCase(cancelBooking.fulfilled, (state, action) => {
      const updated = action.payload;
      const idx = state.list.findIndex((b) => b._id === updated._id);
      if (idx !== -1) {
        state.list[idx] = updated;
      }
    });
  },
});

export const { upsertBookingFromSocket, clearBookingsError, clearCreateError, clearPayError } = bookingsSlice.actions;
export default bookingsSlice.reducer;