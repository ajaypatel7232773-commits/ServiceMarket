const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Admin = require('../models/Admin');
const Provider = require('../models/Provider');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Customer = require('../models/Customer');
const Contact = require('../models/Contact');
const Notification = require('../models/Notification');
const uploadServiceImage = require('../middleware/uploadServiceImage');
const { notifyCustomerBookingUpdate, notifyCustomerPaymentUpdate } = require('../services/persistNotifications');

const parseAdminId = (req) => {
  const raw = req.headers['x-admin-id'] || req.query.adminId || req.body?.adminId;
  if (!raw || !mongoose.Types.ObjectId.isValid(String(raw))) return null;
  return new mongoose.Types.ObjectId(String(raw));
};

router.post('/register', async (req, res) => {
  try {
    const isDevReset = process.env.NODE_ENV !== 'production' && req.query.reset === '1';
    const count = await Admin.countDocuments();
    if (count > 0 && !isDevReset) {
      return res.status(403).json({ error: 'Admin already exists. Use login.' });
    }
    if (count > 0 && isDevReset) {
      await Admin.deleteMany({});
    }
    const { mobile, password } = req.body;
    if (!mobile || !password) {
      return res.status(400).json({ error: 'Mobile and password are required' });
    }
    const trimmedMobile = String(mobile).trim();
    const admin = new Admin({ mobile: trimmedMobile, password });
    await admin.save();

    const saved = await Admin.findById(admin._id).lean();
    if (!saved) {
      return res.status(500).json({ error: 'Failed to save admin to database' });
    }
    res.status(201).json({
      success: true,
      admin: { id: saved._id, mobile: saved.mobile },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Mobile number already registered' });
    }
    console.error('Admin register error:', err);
    res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { mobile, password } = req.body;
    if (!mobile || !password) {
      return res.status(400).json({ error: 'Mobile and password are required' });
    }
    const trimmedMobile = String(mobile).trim();
    const admin = await Admin.findOne({ mobile: trimmedMobile }).select('+password');
    if (!admin) {
      return res.status(401).json({ error: 'Invalid mobile or password' });
    }
    const match = await admin.comparePassword(password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid mobile or password' });
    }
    res.json({
      success: true,
      admin: { id: admin._id, mobile: admin.mobile },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: err.message || 'Login failed' });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { mobile, newPassword } = req.body;
    if (!mobile || !newPassword) {
      return res.status(400).json({ error: 'Mobile and new password are required' });
    }
    if (newPassword.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters' });
    }
    const admin = await Admin.findOne({ mobile: String(mobile).trim() }).select('+password');
    if (!admin) {
      return res.status(404).json({ error: 'No admin found with this mobile number' });
    }
    admin.password = newPassword;
    await admin.save();

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    console.error('Admin forgot-password error:', err);
    res.status(500).json({ error: err.message || 'Password reset failed' });
  }
});

router.get('/dashboard-stats', async (req, res) => {
  try {
    const [
      totalProviders,
      pendingProviders,
      approvedProviders,
      rejectedProviders,
      onlineProviders,
      recentProviders,
      totalServices,
      activeServices,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      inProgressBookings,
      completedBookings,
      cancelledBookings,
      recentBookings,
      revenueAgg,
      totalCustomers,
    ] = await Promise.all([
      Provider.countDocuments(),
      Provider.countDocuments({ status: 'pending' }),
      Provider.countDocuments({ status: 'approved' }),
      Provider.countDocuments({ status: 'rejected' }),
      Provider.countDocuments({ isOnline: true }),
      Provider.find().sort({ createdAt: -1 }).limit(5).select('name mobile status createdAt').lean(),

      Service.countDocuments(),
      Service.countDocuments({ isActive: true }),

      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'in_progress' }),
      Booking.countDocuments({ status: 'completed' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customer', 'name mobile')
        .populate('provider', 'name')
        .populate('service', 'name')
        .select('status totalAmount paymentStatus bookingDate createdAt')
        .lean(),

      Booking.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),

      Customer.countDocuments(),
    ]);

    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    res.json({
      success: true,
      stats: {
        totalProviders,
        pendingProviders,
        approvedProviders,
        rejectedProviders,
        onlineProviders,
        totalServices,
        activeServices,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        inProgressBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue,
        totalCustomers,
      },
      recentProviders,
      recentBookings,
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch stats' });
  }
});

router.get('/customers', async (req, res) => {
  try {
    const customers = await Customer.find()
      .select('_id name mobile email createdAt')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: customers, customers });
  } catch (err) {
    console.error('Get customers error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch customers',
    });
  }
});

// ─── SERVICE MANAGEMENT ─────────────────────────────────────

router.get('/services', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.active === 'true') filter.isActive = true;
    if (req.query.active === 'false') filter.isActive = false;

    const services = await Service.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, services });
  } catch (err) {
    console.error('Get services error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch services' });
  }
});

router.post('/services', uploadServiceImage.single('image'), async (req, res) => {
  try {
    const { name, description, category, price, unit } = req.body;
    if (!name || !category || price == null) {
      return res.status(400).json({ error: 'Name, category, and price are required' });
    }
    const image =
      req.file
        ? `/uploads/services/${req.file.filename}`
        : typeof req.body.image === 'string'
          ? req.body.image
          : '';
    const service = new Service({ name, description, category, price, unit, image });
    await service.save();
    res.status(201).json({ success: true, service });
  } catch (err) {
    console.error('Create service error:', err);
    res.status(500).json({ error: err.message || 'Failed to create service' });
  }
});

router.put('/services/:id', uploadServiceImage.single('image'), async (req, res) => {
  try {
    const { name, description, category, price, unit, isActive } = req.body;
    const update = { name, description, category, price, unit, isActive };
    if (req.file) {
      update.image = `/uploads/services/${req.file.filename}`;
    } else if (typeof req.body.image === 'string') {
      update.image = req.body.image;
    }
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true, runValidators: true }
    ).lean();
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json({ success: true, service });
  } catch (err) {
    console.error('Update service error:', err);
    res.status(500).json({ error: err.message || 'Failed to update service' });
  }
});

router.delete('/services/:id', async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id).lean();
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json({ success: true, message: 'Service deleted' });
  } catch (err) {
    console.error('Delete service error:', err);
    res.status(500).json({ error: err.message || 'Failed to delete service' });
  }
});

router.patch('/services/:id/toggle', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    service.isActive = !service.isActive;
    await service.save();
    res.json({ success: true, service });
  } catch (err) {
    console.error('Toggle service error:', err);
    res.status(500).json({ error: err.message || 'Failed to toggle service' });
  }
});

// ─── PROVIDER MANAGEMENT ─────────────────────────────────────

router.get('/providers', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const providers = await Provider.find(filter)
      .populate('services', 'name category price unit')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, providers });
  } catch (err) {
    console.error('Get providers error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch providers' });
  }
});

router.get('/providers/:id', async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id)
      .populate('services', 'name category price unit')
      .lean();
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    res.json({ success: true, provider });
  } catch (err) {
    console.error('Get provider error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch provider' });
  }
});

router.post('/providers', async (req, res) => {
  try {
    const { name, mobile, email, address, city, aadharNumber, experience, services } = req.body;
    if (!name || !mobile) {
      return res.status(400).json({ error: 'Name and mobile are required' });
    }
    const provider = new Provider({
      name, mobile: String(mobile).trim(), email, address, city,
      aadharNumber, experience, services,
    });
    await provider.save();

    const saved = await Provider.findById(provider._id)
      .populate('services', 'name category price unit')
      .lean();
    res.status(201).json({ success: true, provider: saved });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Mobile number already registered' });
    }
    console.error('Create provider error:', err);
    res.status(500).json({ error: err.message || 'Failed to create provider' });
  }
});

router.put('/providers/:id', async (req, res) => {
  try {
    const { name, mobile, email, address, city, aadharNumber, experience, services } = req.body;
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { name, mobile: mobile ? String(mobile).trim() : undefined, email, address, city, aadharNumber, experience, services },
      { new: true, runValidators: true }
    ).populate('services', 'name category price unit').lean();
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    res.json({ success: true, provider });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Mobile number already registered' });
    }
    console.error('Update provider error:', err);
    res.status(500).json({ error: err.message || 'Failed to update provider' });
  }
});

router.patch('/providers/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Use pending, approved, or rejected.' });
    }
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('services', 'name category price unit').lean();
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    res.json({ success: true, provider });
  } catch (err) {
    console.error('Update provider status error:', err);
    res.status(500).json({ error: err.message || 'Failed to update status' });
  }
});

router.delete('/providers/:id', async (req, res) => {
  try {
    const provider = await Provider.findByIdAndDelete(req.params.id).lean();
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    res.json({ success: true, message: 'Provider deleted' });
  } catch (err) {
    console.error('Delete provider error:', err);
    res.status(500).json({ error: err.message || 'Failed to delete provider' });
  }
});

// ─── BOOKING MANAGEMENT ──────────────────────────────────────

router.get('/bookings', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

    const bookings = await Booking.find(filter)
      .populate('customer', 'name mobile city')
      .populate('provider', 'name mobile city')
      .populate('service', 'name category price unit')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, bookings });
  } catch (err) {
    console.error('Get bookings error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch bookings' });
  }
});

router.get('/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name mobile email city address')
      .populate('provider', 'name mobile email city address')
      .populate('service', 'name category price unit description')
      .lean();
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json({ success: true, booking });
  } catch (err) {
    console.error('Get booking error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch booking' });
  }
});

router.patch('/bookings/:id/status', async (req, res) => {
  try {
    const { status, cancelReason } = req.body;
    const allowed = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Use: ${allowed.join(', ')}` });
    }
    const update = { status };
    if (status === 'cancelled' && cancelReason) update.cancelReason = cancelReason;

    const booking = await Booking.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('customer', 'name mobile city')
      .populate('provider', 'name mobile city')
      .populate('service', 'name category price unit')
      .lean();
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const io = req.app.get('io');
    await notifyCustomerBookingUpdate(io, booking);

    res.json({ success: true, booking });
  } catch (err) {
    console.error('Update booking status error:', err);
    res.status(500).json({ error: err.message || 'Failed to update status' });
  }
});

router.get('/notifications', async (req, res) => {
  try {
    const adminId = parseAdminId(req);
    if (!adminId) {
      return res.status(400).json({
        success: false,
        error: 'Admin id required (X-Admin-Id header or adminId query)',
      });
    }
    const admin = await Admin.findById(adminId).select('_id').lean();
    if (!admin) {
      return res.status(404).json({ success: false, error: 'Invalid admin' });
    }
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const notifications = await Notification.find({
      recipientType: 'admin',
      recipientId: adminId,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    const unreadCount = await Notification.countDocuments({
      recipientType: 'admin',
      recipientId: adminId,
      readAt: null,
    });
    res.json({ success: true, notifications, unreadCount });
  } catch (err) {
    console.error('List admin notifications error:', err);
    res.status(500).json({ error: err.message || 'Failed to load notifications' });
  }
});

router.patch('/notifications/read-all', async (req, res) => {
  try {
    const adminId = parseAdminId(req);
    if (!adminId) {
      return res.status(400).json({
        success: false,
        error: 'Admin id required (X-Admin-Id header or adminId body)',
      });
    }
    const admin = await Admin.findById(adminId).select('_id').lean();
    if (!admin) {
      return res.status(404).json({ success: false, error: 'Invalid admin' });
    }
    await Notification.updateMany(
      { recipientType: 'admin', recipientId: adminId, readAt: null },
      { $set: { readAt: new Date() } }
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Mark all admin notifications read error:', err);
    res.status(500).json({ error: err.message || 'Failed to update notifications' });
  }
});

router.patch('/notifications/:id/read', async (req, res) => {
  try {
    const adminId = parseAdminId(req);
    if (!adminId) {
      return res.status(400).json({
        success: false,
        error: 'Admin id required (X-Admin-Id header or adminId query)',
      });
    }
    const n = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipientType: 'admin',
        recipientId: adminId,
      },
      { $set: { readAt: new Date() } },
      { new: true }
    ).lean();
    if (!n) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    res.json({ success: true, notification: n });
  } catch (err) {
    console.error('Mark admin notification read error:', err);
    res.status(500).json({ error: err.message || 'Failed to update notification' });
  }
});

router.patch('/bookings/:id/payment', async (req, res) => {
  try {
    const { paymentStatus, paymentId } = req.body;
    if (!['pending', 'paid', 'refunded'].includes(paymentStatus)) {
      return res.status(400).json({ error: 'Invalid payment status' });
    }
    const update = { paymentStatus };
    if (paymentId) update.paymentId = paymentId;

    const booking = await Booking.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('customer', 'name mobile city')
      .populate('provider', 'name mobile city')
      .populate('service', 'name category price unit')
      .lean();
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const io = req.app.get('io');
    await notifyCustomerPaymentUpdate(io, booking);

    res.json({ success: true, booking });
  } catch (err) {
    console.error('Update payment status error:', err);
    res.status(500).json({ error: err.message || 'Failed to update payment' });
  }
});

router.delete('/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id).lean();
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json({ success: true, message: 'Booking deleted' });
  } catch (err) {
    console.error('Delete booking error:', err);
    res.status(500).json({ error: err.message || 'Failed to delete booking' });
  }
});

// ─── CONTACT MESSAGES ─────────────────────────────────────

router.get('/contacts', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, contacts });
  } catch (err) {
    console.error('Get contacts error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch contacts' });
  }
});

router.patch('/contacts/:id/resolve', async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    ).lean();
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json({ success: true, contact });
  } catch (err) {
    console.error('Resolve contact error:', err);
    res.status(500).json({ error: err.message || 'Failed to update contact' });
  }
});

router.patch('/contacts/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['new', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Use: new or resolved' });
    }
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).lean();
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json({ success: true, contact });
  } catch (err) {
    console.error('Update contact status error:', err);
    res.status(500).json({ error: err.message || 'Failed to update status' });
  }
});

router.get('/', (req, res) => {
  res.json({ message: 'Admin API' });
});

module.exports = router;