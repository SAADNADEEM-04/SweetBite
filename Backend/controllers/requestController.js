const mongoose = require('mongoose');
const CustomCakeRequest = require('../models/CustomCakeRequest');
const ContactMessage = require('../models/ContactMessage');

const ALLOWED_CAKE_STATUSES = [
  'Pending',
  'Approved',
  'Completed',
  'Delivered',
  'Cancelled',
];

const isValidReferenceImage = (value) => {
  if (!value) return true;
  if (typeof value !== 'string') return false;
  return (
    value.startsWith('data:image/') ||
    value.startsWith('https://') ||
    value.startsWith('http://')
  );
};

/**
 * @desc    Submit a custom cake request
 * @route   POST /api/requests/custom-cake
 * @access  Private (Customer)
 */
const createCustomCakeRequest = async (req, res, next) => {
  try {
    const {
      name,
      cakeType,
      weightPounds,
      deliveryDate,
      referenceImage,
      message,
    } = req.body || {};

    if (!name || !cakeType || !weightPounds || !deliveryDate || !message) {
      return res.status(400).json({
        message:
          'Please provide name, cake type, cake weight, delivery date, and design message',
      });
    }

    const cleanImage = typeof referenceImage === 'string' ? referenceImage.trim() : '';
    if (cleanImage && !isValidReferenceImage(cleanImage)) {
      return res.status(400).json({
        message: 'Reference image must be a valid image data URL or image link',
      });
    }

    const cakeRequest = await CustomCakeRequest.create({
      user: req.user._id,
      name: String(name).trim(),
      cakeType: String(cakeType).trim(),
      weightPounds: String(weightPounds).trim(),
      deliveryDate: String(deliveryDate).trim(),
      referenceImage: cleanImage,
      message: String(message).trim(),
      status: 'Pending',
    });

    res.status(201).json(cakeRequest);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get custom cake requests for the logged-in customer
 * @route   GET /api/requests/my-custom-cakes
 * @access  Private
 */
const getMyCustomCakeRequests = async (req, res, next) => {
  try {
    const requests = await CustomCakeRequest.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all custom cake requests
 * @route   GET /api/requests/custom-cake
 * @access  Private/Admin
 */
const getCustomCakeRequests = async (_req, res, next) => {
  try {
    const requests = await CustomCakeRequest.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel a customer's own custom cake request (Pending or Approved only)
 * @route   PUT /api/requests/custom-cake/:id/cancel
 * @access  Private
 */
const cancelCustomCakeRequest = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid custom cake request ID' });
    }

    const cakeRequest = await CustomCakeRequest.findById(req.params.id);
    if (!cakeRequest) {
      return res.status(404).json({ message: 'Custom cake request not found' });
    }

    if (!cakeRequest.user || cakeRequest.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Not authorized to cancel this custom cake request',
      });
    }

    if (!['Pending', 'Approved'].includes(cakeRequest.status)) {
      return res.status(400).json({
        message: `Request cannot be cancelled because it is already ${cakeRequest.status}`,
      });
    }

    cakeRequest.status = 'Cancelled';
    cakeRequest.cancelledBy = 'Customer';
    await cakeRequest.save();

    res.status(200).json(cakeRequest);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update custom cake request status
 * @route   PUT /api/requests/custom-cake/:id/status
 * @access  Private/Admin
 */
const updateCustomCakeStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid custom cake request ID' });
    }

    const { status } = req.body || {};
    if (!status || !ALLOWED_CAKE_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${ALLOWED_CAKE_STATUSES.join(', ')}`,
      });
    }

    const updates = {
      status,
      cancelledBy: status === 'Cancelled' ? 'Admin' : null,
    };

    const updated = await CustomCakeRequest.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    ).populate('user', 'name email');

    if (!updated) {
      return res.status(404).json({ message: 'Custom cake request not found' });
    }

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a custom cake request
 * @route   DELETE /api/requests/custom-cake/:id
 * @access  Private/Admin
 */
const deleteCustomCakeRequest = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid custom cake request ID' });
    }

    const deleted = await CustomCakeRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Custom cake request not found' });
    }

    res.status(200).json({ message: 'Custom cake request deleted', id: deleted._id });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a Contact Us message
 * @route   POST /api/requests/contact
 * @access  Public
 */
const createContactMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {};

    const contactMessage = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });

    res.status(201).json(contactMessage);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all Contact Us messages
 * @route   GET /api/requests/contact
 * @access  Private/Admin
 */
const getContactMessages = async (_req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.status(200).json(messages);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCustomCakeRequest,
  getMyCustomCakeRequests,
  getCustomCakeRequests,
  cancelCustomCakeRequest,
  updateCustomCakeStatus,
  deleteCustomCakeRequest,
  createContactMessage,
  getContactMessages,
};
