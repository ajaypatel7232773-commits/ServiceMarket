const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'electrical',
        'plumbing',
        'ac_appliances',
        'ac_repair',
        'appliance_repair',
        'ro_water',
        'carpentry',
        'painting',
        'other',
      ],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: true,
      enum: ['per_hour', 'per_day', 'per_visit', 'per_service', 'per_trip', 'per_kg', 'fixed'],
      default: 'fixed',
    },
    image: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, collection: 'services' }
);

module.exports = mongoose.model('Service', serviceSchema);