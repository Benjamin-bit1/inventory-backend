const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const mongoose = require('mongoose');

const getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, product_id, type } = req.query;
    
    const query = {};
    
    if (product_id) {
      query.product_id = product_id;
    }
    
    if (type) {
      query.type = type;
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .populate('product_id', 'name')
        .populate('user_id', 'name')
        .sort({ createdAt: -1 })
        .limit(Number(limit))
        .skip(skip)
        .lean(),
      Transaction.countDocuments(query),
    ]);
    
    // Transform to match frontend expectations
    const transformedTransactions = transactions.map(t => ({
      ...t,
      id: t._id,
      product_name: t.product_id?.name || null,
      user_name: t.user_id?.name || null,
      created_at: t.createdAt,
    }));
    
    res.json({
      success: true,
      transactions: transformedTransactions,
      total,
      page: Number(page),
      limit: Number(limit),
    });
  } catch (error) {
    next(error);
  }
};

const getRecent = async (req, res, next) => {
  try {
    const transactions = await Transaction.find()
      .populate('product_id', 'name')
      .populate('user_id', 'name')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    
    const transformedTransactions = transactions.map(t => ({
      ...t,
      id: t._id,
      product_name: t.product_id?.name || null,
      user_name: t.user_id?.name || null,
      created_at: t.createdAt,
    }));
    
    res.json({ success: true, transactions: transformedTransactions });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/transactions
 * Records a stock-in or stock-out transaction and updates product quantity atomically
 */
const create = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { product_id, type, quantity, note } = req.body;
    const qty = Number(quantity);

    // Find and lock the product
    const product = await Product.findById(product_id).session(session);
    
    if (!product) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    let newQuantity;
    if (type === 'in') {
      newQuantity = product.quantity + qty;
    } else if (type === 'out') {
      if (product.quantity < qty) {
        await session.abortTransaction();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Available: ${product.quantity}`,
        });
      }
      newQuantity = product.quantity - qty;
    } else {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: 'Type must be "in" or "out".' });
    }

    // Update product quantity
    product.quantity = newQuantity;
    await product.save({ session });

    // Record transaction
    const transaction = await Transaction.create([{
      product_id,
      type,
      quantity: qty,
      note: note || null,
      user_id: req.user.id,
    }], { session });

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: `Stock ${type === 'in' ? 'added' : 'removed'} successfully.`,
      transaction_id: transaction[0]._id,
      new_quantity: newQuantity,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

module.exports = { getAll, getRecent, create };
