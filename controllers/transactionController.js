const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const { pool } = require('../config/db');

const getAll = async (req, res, next) => {
  try {
    const { page, limit, product_id, type } = req.query;
    const result = await Transaction.getAll({ page, limit, product_id, type });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getRecent = async (req, res, next) => {
  try {
    const transactions = await Transaction.getRecent(10);
    res.json({ success: true, transactions });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/transactions
 * Records a stock-in or stock-out transaction and updates product quantity atomically
 */
const create = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { product_id, type, quantity, note } = req.body;
    const qty = Number(quantity);

    // Lock the product row for update
    const [rows] = await connection.query(
      'SELECT * FROM products WHERE id = ? FOR UPDATE',
      [product_id]
    );
    const product = rows[0];
    if (!product) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    let newQuantity;
    if (type === 'in') {
      newQuantity = product.quantity + qty;
    } else if (type === 'out') {
      if (product.quantity < qty) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Available: ${product.quantity}`,
        });
      }
      newQuantity = product.quantity - qty;
    } else {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Type must be "in" or "out".' });
    }

    // Update product quantity
    await connection.query('UPDATE products SET quantity = ? WHERE id = ?', [newQuantity, product_id]);

    // Record transaction
    const [result] = await connection.query(
      'INSERT INTO transactions (product_id, type, quantity, note, user_id) VALUES (?, ?, ?, ?, ?)',
      [product_id, type, qty, note || null, req.user.id]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: `Stock ${type === 'in' ? 'added' : 'removed'} successfully.`,
      transaction_id: result.insertId,
      new_quantity: newQuantity,
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

module.exports = { getAll, getRecent, create };
