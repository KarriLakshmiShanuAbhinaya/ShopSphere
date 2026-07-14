const jwt = require('jsonwebtoken');
const prisma = require('../utils/db');
const { JWT_SECRET } = require('../middleware/auth');
const { uploadToCloudinary } = require('../utils/upload');
const path = require('path');

// Hardcoded credentials
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin@123';

const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      const token = jwt.sign(
        { username: ADMIN_USERNAME, isAdmin: true },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({ token, username });
    }

    return res.status(401).json({ error: 'Invalid admin credentials' });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getDashboard = async (req, res) => {
  try {
    const totalProducts = await prisma.product.count();
    const totalOrders = await prisma.order.count();
    const pendingOrders = await prisma.order.count({
      where: { status: 'Pending' }
    });
    const deliveredOrders = await prisma.order.count({
      where: { status: 'Delivered' }
    });

    return res.json({
      totalProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, category, description, price, stock, adminPhone, adminEmail } = req.body;
    
    if (!name || !category || !price || !stock || !adminPhone || !adminEmail) {
      return res.status(400).json({ error: 'Missing required product fields' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Product image is required' });
    }

    let imageUrl = '';
    // Check if Cloudinary is configured and upload
    const cloudinaryUrl = await uploadToCloudinary(req.file.path);
    if (cloudinaryUrl) {
      imageUrl = cloudinaryUrl;
    } else {
      // Local fallback url (serve via Express static middleware)
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const product = await prisma.product.create({
      data: {
        name,
        category,
        description: description || '',
        price: parseFloat(price),
        stock: parseInt(stock),
        imageUrl,
        adminPhone,
        adminEmail
      }
    });

    return res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return res.json(products);
  } catch (error) {
    console.error('Get admin products error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, description, price, stock, adminPhone, adminEmail } = req.body;

    const existingProduct = await prisma.product.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    let imageUrl = existingProduct.imageUrl;
    // Check if a new file was uploaded
    if (req.file) {
      const cloudinaryUrl = await uploadToCloudinary(req.file.path);
      if (cloudinaryUrl) {
        imageUrl = cloudinaryUrl;
      } else {
        imageUrl = `/uploads/${req.file.filename}`;
      }
    }

    const updatedProduct = await prisma.product.update({
      where: { id: parseInt(id) },
      data: {
        name: name || existingProduct.name,
        category: category || existingProduct.category,
        description: description !== undefined ? description : existingProduct.description,
        price: price ? parseFloat(price) : existingProduct.price,
        stock: stock ? parseInt(stock) : existingProduct.stock,
        imageUrl,
        adminPhone: adminPhone || existingProduct.adminPhone,
        adminEmail: adminEmail || existingProduct.adminEmail
      }
    });

    return res.json(updatedProduct);
  } catch (error) {
    console.error('Update product error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id);

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await prisma.product.delete({
      where: { id: productId }
    });

    return res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        orderItems: {
          include: {
            product: true
          }
        },
        user: {
          select: {
            name: true,
            phone: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(orders);
  } catch (error) {
    console.error('Get admin orders error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Accepted', 'Packed', 'Shipped', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { status },
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      }
    });

    return res.json(updatedOrder);
  } catch (error) {
    console.error('Update order status error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  adminLogin,
  getDashboard,
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  getOrders,
  updateOrderStatus
};
