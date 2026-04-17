const { pool } = require('../config/db');

const Supplier = {
  async getAll() {
    const [rows] = await pool.query(
      `SELECT s.*, COUNT(p.id) AS product_count
       FROM suppliers s
       LEFT JOIN products p ON p.supplier_id = s.id
       GROUP BY s.id
       ORDER BY s.name ASC`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create({ name, contact, email, address }) {
    const [result] = await pool.query(
      'INSERT INTO suppliers (name, contact, email, address) VALUES (?, ?, ?, ?)',
      [name, contact, email || null, address || null]
    );
    return result.insertId;
  },

  async update(id, { name, contact, email, address }) {
    const [result] = await pool.query(
      'UPDATE suppliers SET name = ?, contact = ?, email = ?, address = ? WHERE id = ?',
      [name, contact, email || null, address || null, id]
    );
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM suppliers WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

module.exports = Supplier;
