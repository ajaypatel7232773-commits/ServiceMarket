const Notification = require('../models/Notification');
const Admin = require('../models/Admin');

const serviceLabel = (booking) => {
  const s = booking && booking.service;
  if (s && typeof s === 'object' && s.name) return s.name;
  return 'Service';
};

async function notifyAdminsNewBooking(io, booking) {
  const title = 'New booking';
  const message = `${serviceLabel(booking)}${booking.district ? ` · ${booking.district}` : ''}`;
  let inserted = [];
  try {
    const admins = await Admin.find().select('_id').lean();
    if (admins.length) {
      const rows = admins.map((a) => ({
        recipientType: 'admin',
        recipientId: a._id,
        title,
        message,
        type: 'new_booking',
        booking: booking._id,
      }));
      inserted = await Notification.insertMany(rows);
    }
  } catch (err) {
    console.error('notifyAdminsNewBooking persist error:', err);
  }
  if (io) {
    io.to('admin').emit('newBooking', { booking });
  }
  return inserted;
}

function resolveCustomerId(booking) {
  const cust = booking && booking.customer;
  if (cust == null) return null;
  if (typeof cust === 'object') return cust._id || cust.id || null;
  return cust;
}

function emitCustomerBookingUpdate(io, booking) {
  if (!io || !booking) return;
  const customerId = resolveCustomerId(booking);
  if (!customerId) return;
  io.to(String(customerId)).emit('bookingUpdate', { booking });
}

function emitCustomerNotificationRefresh(io, customerId) {
  if (!io || !customerId) return;
  io.to(String(customerId)).emit('customerNotificationRefresh');
}

async function notifyCustomerBookingUpdate(io, booking) {
  const customerId = resolveCustomerId(booking);
  if (!customerId) return null;

  const status = booking.status || '';
  const title = 'Booking updated';
  const message = `Your booking status is now ${String(status).replace(/_/g, ' ')}.`;

  let doc = null;
  try {
    doc = await Notification.create({
      recipientType: 'customer',
      recipientId: customerId,
      title,
      message,
      type: 'booking_update',
      booking: booking._id,
    });
  } catch (err) {
    console.error('notifyCustomerBookingUpdate persist error:', err);
  }

  emitCustomerBookingUpdate(io, booking);
  emitCustomerNotificationRefresh(io, customerId);
  return doc;
}

async function notifyCustomerPaymentUpdate(io, booking) {
  const customerId = resolveCustomerId(booking);
  if (!customerId) return null;

  const paymentStatus = booking.paymentStatus || '';
  const title = 'Payment updated';
  const message = `Your booking payment is now ${String(paymentStatus).replace(/_/g, ' ')}.`;

  let doc = null;
  try {
    doc = await Notification.create({
      recipientType: 'customer',
      recipientId: customerId,
      title,
      message,
      type: 'booking_update',
      booking: booking._id,
    });
  } catch (err) {
    console.error('notifyCustomerPaymentUpdate persist error:', err);
  }

  emitCustomerBookingUpdate(io, booking);
  emitCustomerNotificationRefresh(io, customerId);
  return doc;
}

module.exports = {
  notifyAdminsNewBooking,
  notifyCustomerBookingUpdate,
  notifyCustomerPaymentUpdate,
  emitCustomerBookingUpdate,
};