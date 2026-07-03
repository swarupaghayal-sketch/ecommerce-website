const { WishlistItem, Product, Category } = require('../models');

// GET /api/wishlist
exports.getWishlist = async (req, res) => {
  try {
    const items = await WishlistItem.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product, include: [Category] }],
      order: [['createdAt', 'DESC']],
    });

    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/wishlist - add product to wishlist
exports.addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' });
    }

    const existing = await WishlistItem.findOne({
      where: { userId: req.user.id, productId },
    });
    if (existing) {
      return res.status(400).json({ message: 'Already in wishlist' });
    }

    const item = await WishlistItem.create({ userId: req.user.id, productId });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/wishlist/:productId - remove product from wishlist
exports.removeFromWishlist = async (req, res) => {
  try {
    const deleted = await WishlistItem.destroy({
      where: { userId: req.user.id, productId: req.params.productId },
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Item not found in wishlist' });
    }

    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
