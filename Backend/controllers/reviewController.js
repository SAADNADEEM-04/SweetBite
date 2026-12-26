const mongoose = require('mongoose');
const Review = require('../models/Review');

/**
 * @desc    Fetch all customer reviews
 * @route   GET /api/reviews
 * @access  Public
 */
const getReviews = async (_req, res, next) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new customer review
 * @route   POST /api/reviews
 * @access  Public
 */
const createReview = async (req, res, next) => {
  try {
    const { userName, rating, comment, avatarUrl } = req.body || {};

    const review = await Review.create({
      userName,
      rating,
      comment,
      avatarUrl: avatarUrl || '',
    });

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a customer review (admin moderation)
 * @route   DELETE /api/reviews/:id
 * @access  Private/Admin
 */
const deleteReview = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid review ID' });
    }

    const deletedReview = await Review.findByIdAndDelete(req.params.id);
    if (!deletedReview) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.status(200).json({ message: 'Review deleted successfully', id: deletedReview._id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReviews,
  createReview,
  deleteReview,
};
