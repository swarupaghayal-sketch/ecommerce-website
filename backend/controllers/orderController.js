const { CartItem, Product, Order, OrderItem, sequelize } = require('../models');
const stripe = require('../config/stripe');

// POST /api/orders/create-payment-intent
// Creates a Stripe PaymentIntent based on the user's current cart total
exports.createPaymentIntent = async (req, res) => {
  try {
    const cartItems = await CartItem.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product }],
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const total = cartItems.reduce(
      (sum, item) => sum + Number(item.Product.price) * item.quantity,
      0
    );

    // Stripe expects amount in smallest currency unit (paise for INR, cents for USD)
    const amountInSmallestUnit = Math.round(total * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInSmallestUnit,
      currency: 'inr', // change to 'usd' if needed
      metadata: { userId: String(req.user.id) },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      total,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/orders - confirm order after successful Stripe payment
// Body: { paymentIntentId }
exports.createOrder = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      await t.rollback();
      return res.status(400).json({ message: 'paymentIntentId is required' });
    }

    // Verify payment actually succeeded on Stripe's side
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      await t.rollback();
      return res.status(400).json({ message: 'Payment not completed' });
    }

    const cartItems = await CartItem.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product }],
      transaction: t,
    });

    if (cartItems.length === 0) {
      await t.rollback();
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const total = cartItems.reduce(
      (sum, item) => sum + Number(item.Product.price) * item.quantity,
      0
    );

    const order = await Order.create(
      {
        userId: req.user.id,
        totalAmount: total,
        status: 'paid',
        stripePaymentId: paymentIntentId,
      },
      { transaction: t }
    );

    for (const item of cartItems) {
      await OrderItem.create(
        {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          priceAtPurchase: item.Product.price,
        },
        { transaction: t }
      );

      // reduce stock
      await item.Product.decrement('stock', { by: item.quantity, transaction: t });
    }

    // clear the cart after order is placed
    await CartItem.destroy({ where: { userId: req.user.id }, transaction: t });

    await t.commit();

    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/orders - get logged-in user's orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [{ model: OrderItem, include: [Product] }],
      order: [['createdAt', 'DESC']],
    });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/orders/:id - get single order detail
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: OrderItem, include: [Product] }],
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
