const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const { upload } = require('../utils/upload');
const {
  adminLogin,
  getDashboard,
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  getOrders,
  updateOrderStatus
} = require('../controllers/adminController');

// Public route
router.post('/login', adminLogin);

// Protected routes (admin authorization required)
router.get('/dashboard', verifyAdmin, getDashboard);
router.post('/product', verifyAdmin, upload.single('image'), createProduct);
router.get('/products', verifyAdmin, getProducts);
router.put('/product/:id', verifyAdmin, upload.single('image'), updateProduct);
router.delete('/product/:id', verifyAdmin, deleteProduct);
router.get('/orders', verifyAdmin, getOrders);
router.put('/order/:id/status', verifyAdmin, updateOrderStatus);

module.exports = router;
