const { pool } = require('../config/db');

const Transaction = {
  async getAll({ page = 1, limit = 20, product_id = null, type = null } = {}) {
    const offset = (page - 1) * limit;
    let conditions = ['1=1'];
    const params = [];

    if (product_id) {
      conditions.push('t.product_id = ?');
      params.push(product_id);
    }
    if (type) {
      conditions.push('t.type = ?');
      params.push(type);
    }

    const where = conditions.join(' AND ');

    const [rows] = await pool.query(
      `SELECT t.*, p.name AS product_name, u.name AS user_name
       FROM transactions t
       LEFT JOIN products p ON t.product_id = p.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE ${where}
       ORDER BY t.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM transactions t WHERE ${where}`,
      params
    );

    return { transactions: rows, total, page: Number(page), limit: Number(limit) };
  },

  async create({ product_id, type, quantity, note, user_id }) {
    const [result] = await pool.query(
      `INSERT INTO transactions (product_id, type, quantity, note, user_id)
       VALUES (?, ?, ?, ?, ?)`,
      [product_id, type, quantity, note || null, user_id]
    );
    return result.insertId;
  },

  /**
   * Get recent transactions for dashboard activity feed
   */
  async getRecent(limit = 10) {
    const [rows] = await pool.query(
      `SELECT t.*, p.name AS product_name, u.name AS user_name
       FROM transactions t
       LEFT JOIN products p ON t.product_id = p.id
       LEFT JOIN users u ON t.user_id = u.id
       ORDER BY t.created_at DESC
       LIMIT ?`,
      [limit]
    );
    return rows;
  },
};

module.exports = Transaction;
