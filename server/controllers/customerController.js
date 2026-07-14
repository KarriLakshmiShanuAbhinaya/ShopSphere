const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/db');
const { JWT_SECRET } = require('../middleware/auth');
const { sendAdminOrderNotification } = require('../utils/email');

const register = async (req, res) => {
  try {
    const { name, phone, email, password, confirmPassword } = req.body;

    if (!name || !phone || !password || !confirmPassword) {
      return res.status(400).json({ error: 'All fields except email are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    // Check if phone already registered
    const existingUser = await prisma.user.findUnique({
      where: { phone }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Phone number already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        phone,
        email: email || null,
        password: hashedPassword
      }
    });

    return res.status(201).json({ message: 'User registered successfully', userId: user.id });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ error: 'Phone and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { phone }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid phone or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid phone or password' });
    }

    const token = jwt.sign(
      { userId: user.id, name: user.name, isAdmin: false },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getProducts = async (req, res) => {
  try {
    const { search, category } = req.query;

    const where = {};
    if (category) {
      where.category = {
        equals: category,
        mode: 'insensitive'
      };
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } }
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    return res.json(products);
  } catch (error) {
    console.error('Get customer products error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getProductDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: parseInt(id) }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.json(product);
  } catch (error) {
    console.error('Get product details error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const userId = req.user.userId;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const qty = parseInt(quantity) || 1;
    const prodId = parseInt(productId);

    // Verify product exists and check stock
    const product = await prisma.product.findUnique({
      where: { id: prodId }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if item already in cart
    const existingCartItem = await prisma.cart.findFirst({
      where: {
        userId,
        productId: prodId
      }
    });

    let cartItem;
    if (existingCartItem) {
      const newQuantity = existingCartItem.quantity + qty;
      if (newQuantity > product.stock) {
        return res.status(400).json({ error: `Cannot add more items. Available stock: ${product.stock}` });
      }

      cartItem = await prisma.cart.update({
        where: { id: existingCartItem.id },
        data: { quantity: newQuantity }
      });
    } else {
      if (qty > product.stock) {
        return res.status(400).json({ error: `Cannot add items. Available stock: ${product.stock}` });
      }

      cartItem = await prisma.cart.create({
        data: {
          userId,
          productId: prodId,
          quantity: qty
        }
      });
    }

    return res.json(cartItem);
  } catch (error) {
    console.error('Add to cart error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getCart = async (req, res) => {
  try {
    const userId = req.user.userId;
    const cartItems = await prisma.cart.findMany({
      where: { userId },
      include: {
        product: true
      }
    });
    return res.json(cartItems);
  } catch (error) {
    console.error('Get cart error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const updateCart = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const userId = req.user.userId;

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive integer' });
    }

    const cartItem = await prisma.cart.findFirst({
      where: {
        id: parseInt(id),
        userId
      },
      include: {
        product: true
      }
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    if (qty > cartItem.product.stock) {
      return res.status(400).json({ error: `Requested quantity exceeds available stock of ${cartItem.product.stock}` });
    }

    const updatedCartItem = await prisma.cart.update({
      where: { id: parseInt(id) },
      data: { quantity: qty },
      include: { product: true }
    });

    return res.json(updatedCartItem);
  } catch (error) {
    console.error('Update cart error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteCart = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const cartItem = await prisma.cart.findFirst({
      where: {
        id: parseInt(id),
        userId
      }
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    await prisma.cart.delete({
      where: { id: parseInt(id) }
    });

    return res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Delete cart item error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const checkout = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { customerName, phone, address, city, state, pincode } = req.body;

    if (!customerName || !phone || !address || !city || !state || !pincode) {
      return res.status(400).json({ error: 'All shipping details are required' });
    }

    // Retrieve active cart items
    const cartItems = await prisma.cart.findMany({
      where: { userId },
      include: {
        product: true
      }
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    // Check stock for all items
    for (const item of cartItems) {
      if (item.quantity > item.product.stock) {
        return res.status(400).json({
          error: `Insufficient stock for product "${item.product.name}". Available stock: ${item.product.stock}`
        });
      }
    }

    // Run database transaction to decrease stock and save order details
    const orderResult = await prisma.$transaction(async (tx) => {
      // 1. Calculate grand total
      let grandTotal = 0;
      for (const item of cartItems) {
        grandTotal += item.product.price * item.quantity;
      }

      // 2. Create the order header
      const order = await tx.order.create({
        data: {
          userId,
          customerName,
          phone,
          address,
          city,
          state,
          pincode,
          total: grandTotal,
          status: 'Pending'
        }
      });

      // 3. Create order items and decrement stock
      const orderItemsToCreate = [];
      for (const item of cartItems) {
        // Decrement product stock
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });

        // Add to array for batch insert or single insert
        const orderItem = await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price
          }
        });
        
        orderItemsToCreate.push(orderItem);
      }

      // 4. Delete items from user's cart
      await tx.cart.deleteMany({
        where: { userId }
      });

      return { order, orderItemsToCreate };
    });

    // Populate products on order items for email notification and response
    const completeOrderItems = await prisma.orderItem.findMany({
      where: { orderId: orderResult.order.id },
      include: {
        product: true
      }
    });

    // Send email notification to admin asynchronously (doesn't block the client checkout response)
    sendAdminOrderNotification(orderResult.order, completeOrderItems).catch(err => {
      console.error('Asynchronous email trigger failure:', err);
    });

    return res.status(201).json({
      message: 'Order placed successfully',
      orderId: orderResult.order.id,
      order: orderResult.order,
      items: completeOrderItems
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return res.status(500).json({ error: 'Internal server error during checkout' });
  }
};

const getOrders = async (req, res) => {
  try {
    const userId = req.user.userId;
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(orders);
  } catch (error) {
    console.error('Get customer orders error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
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
};
