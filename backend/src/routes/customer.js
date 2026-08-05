const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Provider = require('../models/Provider');
const Contact = require('../models/Contact');
const Notification = require('../models/Notification');
const { notifyAdminsNewBooking } = require('../services/persistNotifications');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || process.env.CUSTOMER_JWT_SECRET || 'customer-secret-change-in-production';

const optionalAuth = (req, res, next) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const token = auth.slice(7);
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded.role === 'customer' && decoded.id) req.customerId = decoded.id;
    } catch (_) { }
  }
  next();
};

const requireAuth = (req, res, next) => {
  if (!req.customerId) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  next();
};

router.get('/notifications', optionalAuth, requireAuth, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const notifications = await Notification.find({
      recipientType: 'customer',
      recipientId: req.customerId,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    const unreadCount = await Notification.countDocuments({
      recipientType: 'customer',
      recipientId: req.customerId,
      readAt: null,
    });
    res.json({ success: true, notifications, unreadCount });
  } catch (err) {
    console.error('List customer notifications error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to load notifications',
    });
  }
});

router.patch('/notifications/read-all', optionalAuth, requireAuth, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientType: 'customer', recipientId: req.customerId, readAt: null },
      { $set: { readAt: new Date() } }
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Mark all customer notifications read error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to update notifications',
    });
  }
});

router.delete('/notifications/clear-all', optionalAuth, requireAuth, async (req, res) => {
  try {
    await Notification.deleteMany({
      recipientType: 'customer',
      recipientId: req.customerId,
    });
    res.json({ success: true });
  } catch (err) {
    console.error('Clear customer notifications error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to clear notifications',
    });
  }
});

router.patch('/notifications/:id/read', optionalAuth, requireAuth, async (req, res) => {
  try {
    const n = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipientType: 'customer',
        recipientId: req.customerId,
      },
      { $set: { readAt: new Date() } },
      { new: true }
    ).lean();
    if (!n) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.json({ success: true, notification: n });
  } catch (err) {
    console.error('Mark customer notification read error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to update notification',
    });
  }
});

router.post('/contact', async (req, res) => {
  try {
    const { fullName, mobile, email, subject, message } = req.body;
    if (!fullName || !mobile || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Full name, mobile, email and message are required',
      });
    }
    const contact = new Contact({
      fullName: String(fullName).trim(),
      mobile: String(mobile).trim(),
      email: String(email).trim().toLowerCase(),
      subject: subject ? String(subject).trim() : '',
      message: String(message).trim(),
    });
    await contact.save();
    res.status(201).json({ success: true, message: 'Thank you! We have received your message.' });
  } catch (err) {
    console.error('Contact submit error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to submit contact form',
    });
  }
});

router.get('/services/:serviceId/providers', async (req, res) => {
  try {
    const { serviceId } = req.params;
    if (!serviceId) {
      return res.status(400).json({ success: false, message: 'Service ID required', data: [], providers: [] });
    }
    const serviceIdObj = mongoose.Types.ObjectId.isValid(serviceId)
      ? new mongoose.Types.ObjectId(serviceId)
      : serviceId;
    let providers = await Provider.find({
      status: 'approved',
      $or: [
        { services: serviceIdObj },
        { services: serviceId },
      ],
    }).select('name mobile email rating').sort({ rating: -1, name: 1 }).lean();
    if (!providers || providers.length === 0) {
      providers = await Provider.find({ status: 'approved' })
        .select('name mobile email rating')
        .sort({ rating: -1, name: 1 })
        .lean();
    }
    return res.json({ success: true, data: providers, providers });
  } catch (err) {
    console.error('Get providers for service error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch providers',
      data: [],
      providers: [],
    });
  }
});

router.get('/services', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: services, services });
  } catch (err) {
    console.error('Get customer services error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch services',
    });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, mobile, password, email } = req.body;
    if (!name || !mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, mobile and password are required',
      });
    }

    const trimmedMobile = String(mobile).trim().replace(/\D/g, '').slice(-10);
    if (trimmedMobile.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 10-digit mobile number',
      });
    }

    const existing = await Customer.findOne({ mobile: trimmedMobile });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number already registered',
      });
    }

    const customer = new Customer({
      name: String(name).trim(),
      mobile: trimmedMobile,
      password: String(password),
      email: email ? String(email).trim().toLowerCase() : '',
    });
    await customer.save();

    const saved = await Customer.findById(customer._id).select('-password').lean();
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: saved,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number already registered',
      });
    }
    console.error('Customer register error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Registration failed',
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { mobile, password } = req.body;
    if (!mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'Mobile and password are required',
      });
    }

    const trimmedMobile = String(mobile).trim().replace(/\D/g, '').slice(-10);
    const customer = await Customer.findOne({ mobile: trimmedMobile, isActive: true }).select('+password');
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile or password',
      });
    }

    const match = await customer.comparePassword(password);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile or password',
      });
    }

    const token = jwt.sign(
      { id: customer._id.toString(), role: 'customer' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const user = await Customer.findById(customer._id).select('-password').lean();
    res.json({
      success: true,
      token,
      user,
    });
  } catch (err) {
    console.error('Customer login error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Login failed',
    });
  }
});

const computeBookingAmount = (service, quantity) => {
  const price = Number(service.price) || 0;
  const qty = Number(quantity) || 0;
  switch (service.unit) {
    case 'per_acre':
    case 'per_hour':
    case 'per_day':
    case 'per_kg':
      return Math.round(price * qty) || price;
    case 'per_visit':
    case 'per_service':
    case 'per_trip':
    case 'fixed':
    default:
      return price;
  }
};

router.post('/bookings', optionalAuth, requireAuth, async (req, res) => {
  try {
    const { serviceId, providerId, quantity, address, district, bookingDate, bookingTime, notes } = req.body;

    const missing = [];
    if (!serviceId || (typeof serviceId === 'string' && !serviceId.trim())) missing.push('serviceId');
    if (address == null || (typeof address === 'string' && !address.trim())) missing.push('address');
    if (district == null || (typeof district === 'string' && !district.trim())) missing.push('district');
    if (bookingDate == null || (typeof bookingDate === 'string' && !bookingDate.trim())) missing.push('bookingDate');
    if (bookingTime == null || (typeof bookingTime === 'string' && !bookingTime.trim())) missing.push('bookingTime');
    if (missing.length) {
      return res.status(400).json({
        success: false,
        message: `Missing or invalid: ${missing.join(', ')}`,
      });
    }

    const quantityNum = Number(quantity);
    if (!Number.isFinite(quantityNum) || quantityNum <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity (greater than 0) is required',
      });
    }

    const service = await Service.findById(serviceId).lean();
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const pricePerUnit = Number(service.price) || 0;
    const totalAmount = computeBookingAmount(service, quantityNum);

    const bookingPayload = {
      customer: req.customerId,
      service: serviceId,
      quantity: quantityNum,
      address: String(address).trim(),
      district: String(district).trim(),
      bookingDate: new Date(bookingDate),
      bookingTime: String(bookingTime).trim(),
      notes: notes ? String(notes).trim() : '',
      pricePerUnit,
      totalAmount,
      status: 'pending',
      paymentStatus: 'unpaid',
    };
    if (providerId) {
      const provider = await Provider.findById(providerId).lean();
      if (provider) bookingPayload.provider = providerId;
    }

    const booking = new Booking(bookingPayload);
    await booking.save();

    const created = await Booking.findById(booking._id).populate('provider', 'name mobile').populate('service', 'name category price unit').lean();

    const io = req.app.get('io');
    await notifyAdminsNewBooking(io, created);

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    console.error('Create customer booking error:', err);
    if (err.name === 'ValidationError') {
      const msg = Object.values(err.errors || {}).map((e) => e.message).join('; ') || err.message;
      return res.status(400).json({ success: false, message: msg });
    }
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to create booking',
    });
  }
});

router.patch('/bookings/:id/cancel', optionalAuth, requireAuth, async (req, res) => {
  try {
    const { id: bookingId } = req.params;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID required' });
    }
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    const customerIdStr = String(req.customerId);
    const bookingCustomerStr = String(booking.customer);
    if (bookingCustomerStr !== customerIdStr) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own booking' });
    }
    if (booking.status === 'completed' || booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Completed or already cancelled bookings cannot be cancelled',
      });
    }
    booking.status = 'cancelled';
    await booking.save();
    const updated = await Booking.findById(booking._id)
      .populate('provider', 'name mobile')
      .populate('service', 'name category price unit')
      .lean();
    return res.json({ success: true, data: updated, message: 'Booking cancelled successfully' });
  } catch (err) {
    console.error('Cancel booking error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to cancel booking',
    });
  }
});

router.get('/bookings', optionalAuth, requireAuth, async (req, res) => {
  try {
    const filter = { customer: req.customerId };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

    const bookings = await Booking.find(filter).populate('provider', 'name mobile').populate('service', 'name category price unit').sort({ createdAt: -1 }).lean();

    res.json({ success: true, data: bookings, bookings });
  } catch (err) {
    console.error('Get customer bookings error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch bookings',
    });
  }
});

router.get('/me', optionalAuth, requireAuth, async (req, res) => {
  try {
    const user = await Customer.findById(req.customerId).select('-password').lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.json({ success: true, user });
  } catch (err) {
    console.error('Get customer profile error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to fetch profile' });
  }
});

router.patch('/profile', optionalAuth, requireAuth, async (req, res) => {
  try {
    const { name, email, address } = req.body;
    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (email !== undefined) update.email = String(email).trim().toLowerCase();
    if (address !== undefined) update.address = String(address).trim();

    const user = await Customer.findByIdAndUpdate(
      req.customerId,
      { $set: update },
      { new: true, runValidators: true }
    ).select('-password').lean();

    if (!user) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.json({ success: true, user, message: 'Profile updated' });
  } catch (err) {
    console.error('Update customer profile error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to update profile' });
  }
});

router.patch('/change-password', optionalAuth, requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current password and new password are required' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    const customer = await Customer.findById(req.customerId).select('+password');
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const match = await customer.comparePassword(currentPassword);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    customer.password = String(newPassword);
    await customer.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to change password' });
  }
});

router.get('/', (req, res) => {
  res.json({ message: 'Customer API', register: 'POST /register', login: 'POST /login' });
});

module.exports = router;