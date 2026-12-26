const mongoose = require('mongoose');

const customCakeRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    cakeType: {
      type: String,
      required: [true, 'Cake type is required'],
      trim: true,
    },
    weightPounds: {
      type: String,
      required: [true, 'Cake weight (in pounds) is required'],
      trim: true,
    },
    deliveryDate: {
      type: String,
      required: [true, 'Delivery date is required'],
      trim: true,
    },
    referenceImage: {
      type: String,
      trim: true,
      default: '',
    },
    message: {
      type: String,
      required: [true, 'Request details message is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Approved', 'Completed', 'Delivered', 'Cancelled'],
        message: 'Invalid custom cake request status',
      },
      default: 'Pending',
    },
    cancelledBy: {
      type: String,
      enum: {
        values: ['Customer', 'Admin', null],
        message: 'cancelledBy must be Customer, Admin, or null',
      },
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CustomCakeRequest', customCakeRequestSchema);
