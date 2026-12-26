const express = require('express');
const {
  createCustomCakeRequest,
  getMyCustomCakeRequests,
  getCustomCakeRequests,
  cancelCustomCakeRequest,
  updateCustomCakeStatus,
  deleteCustomCakeRequest,
  createContactMessage,
  getContactMessages,
} = require('../controllers/requestController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/custom-cake', protect, createCustomCakeRequest);
router.get('/my-custom-cakes', protect, getMyCustomCakeRequests);
router.put('/custom-cake/:id/cancel', protect, cancelCustomCakeRequest);
router.get('/custom-cake', protect, adminOnly, getCustomCakeRequests);
router.put('/custom-cake/:id/status', protect, adminOnly, updateCustomCakeStatus);
router.delete('/custom-cake/:id', protect, adminOnly, deleteCustomCakeRequest);

router.post('/contact', createContactMessage);
router.get('/contact', protect, adminOnly, getContactMessages);

module.exports = router;
