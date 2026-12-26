const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

const ALLOWED_ORDER_STATUSES = ['Pending', 'Confirmed', 'Delivered', 'Cancelled'];

/**
 * @desc    Place a new order from the logged-in user's cart
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: 'Admins cannot place customer orders' });
    }

    const { items, shippingAddress, phone } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    const trimmedAddress = shippingAddress != null ? String(shippingAddress).trim() : '';
    const trimmedPhone = phone != null ? String(phone).trim() : '';

    if (!trimmedAddress || !trimmedPhone) {
      return res.status(400).json({ message: 'Shipping address and phone number are required' });
    }

    const normalizedItems = [];
    for (const item of items) {
      const productId = item?.product || item?.productId || item?._id;
      const quantity = Number(item?.quantity);

      if (!productId || !mongoose.isValidObjectId(productId)) {
        return res.status(400).json({ message: 'Each order item must reference a valid product ID' });
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: 'Each order item must have a whole-number quantity of at least 1',
        });
      }

      normalizedItems.push({
        product: String(productId),
        name: item?.name != null ? String(item.name).trim() : '',
        price: Number(item?.price),
        quantity,
      });
    }

    const uniqueProductIds = [...new Set(normalizedItems.map((item) => item.product))];
    const products = await Product.find({ _id: { $in: uniqueProductIds } });
    const productMap = new Map(products.map((product) => [product._id.toString(), product]));

    const orderItems = [];
    let totalAmount = 0;

    for (const item of normalizedItems) {
      const dbProduct = productMap.get(item.product);
      if (!dbProduct) {
        return res.status(404).json({
          message: `One or more items in your cart are no longer available (${item.name || item.product}). Please remove them and add again from the menu.`,
        });
      }

      const itemPrice = Number(dbProduct.price);
      orderItems.push({
        product: dbProduct._id,
        name: dbProduct.name || item.name,
        price: itemPrice,
        quantity: item.quantity,
      });

      totalAmount += itemPrice * item.quantity;
    }

    totalAmount = Math.round(totalAmount * 100) / 100;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress: trimmedAddress,
      phone: trimmedPhone,
      status: 'Pending',
    });

    // Save the customer's latest delivery details without re-running full user save hooks.
    await User.findByIdAndUpdate(
      req.user._id,
      {
        phone: trimmedPhone,
        shippingAddress: trimmedAddress,
      },
      { new: true }
    );

    res.status(201).json(order);
  } catch (err) {
    console.error('Create order error:', err);
    res.status(err.statusCode || 400).json({
      message: err.message || 'Failed to place order',
    });
  }
};

/**
 * @desc    Get logged-in user's order history
 * @route   GET /api/orders/myorders
 * @access  Private
 */
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product', 'name imageUrl category')
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all customer orders
 * @route   GET /api/orders
 * @access  Private/Admin
 */
const getAllOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name imageUrl category')
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel a customer's own order (Pending or Confirmed only)
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
const cancelOrder = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }

    if (!['Pending', 'Confirmed'].includes(order.status)) {
      return res.status(400).json({
        message: `Order cannot be cancelled because it is already ${order.status}`,
      });
    }

    order.status = 'Cancelled';
    order.cancelledBy = 'Customer';
    await order.save();

    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an order's status
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const { status } = req.body || {};
    if (!status || !ALLOWED_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${ALLOWED_ORDER_STATUSES.join(', ')}`,
      });
    }

    const updates = {
      status,
      cancelledBy: status === 'Cancelled' ? 'Admin' : null,
    };

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    ).populate('user', 'name email');

    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  cancelOrder,
  updateOrderStatus,
};
