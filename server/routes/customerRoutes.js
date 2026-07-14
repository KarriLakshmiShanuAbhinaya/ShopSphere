const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const {
  register,
  login,
  getProducts,
  getProductDetails,
  addToCart,
  getCart,
  updateCart,
  deleteCart,
  checkout,
  getOrders
} = require('../controllers/customerController');

// Public customer routes
router.post('/register', register);
router.post('/login', login);
router.get('/products', getProducts);
router.get('/product/:id', getProductDetails);

// Protected customer routes (requires user authentication token)
router.post('/cart', verifyToken, addToCart);
router.get('/cart', verifyToken, getCart);
router.put('/cart/:id', verifyToken, updateCart);
router.delete('/cart/:id', verifyToken, deleteCart);
router.post('/checkout', verifyToken, checkout);
router.get('/orders', verifyToken, getOrders);

module.exports = router;
