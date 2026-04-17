const { pool } = require('../config/db');

const LOW_STOCK_THRESHOLD = 10;

const Product = {
  /**
   * Get all products with category and supplier names, with optional search/filter
   */
  async getAll({ search = '', category_id = null, low_stock = false, page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    let conditions = ['1=1'];
    const params = [];

    if (search) {
      conditions.push('(p.name LIKE ? OR p.sku LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category_id) {
      conditions.push('p.category_id = ?');
      params.push(category_id);
    }
    if (low_stock) {
      conditions.push(`p.quantity <= ${LOW_STOCK_THRESHOLD}`);
    }

    const where = conditions.join(' AND ');

    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, s.name AS supplier_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE ${where}
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM products p WHERE ${where}`,
      params
    );

    return { products: rows, total, page: Number(page), limit: Number(limit) };
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, s.name AS supplier_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async create({ name, sku, category_id, quantity, price, supplier_id, description }) {
    const [result] = await pool.query(
      `INSERT INTO products (name, sku, category_id, quantity, price, supplier_id, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, sku || null, category_id || null, quantity, price, supplier_id || null, description || null]
    );
    return result.insertId;
  },

  async update(id, { name, sku, category_id, quantity, price, supplier_id, description }) {
    const [result] = await pool.query(
      `UPDATE products SET name = ?, sku = ?, category_id = ?, quantity = ?, price = ?,
       supplier_id = ?, description = ? WHERE id = ?`,
      [name, sku || null, category_id || null, quantity, price, supplier_id || null, description || null, id]
    );
    return result.affectedRows > 0;
  },

  async updateQuantity(id, newQuantity) {
    const [result] = await pool.query('UPDATE products SET quantity = ? WHERE id = ?', [
      newQuantity,
      id,
    ]);
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  /**
   * Dashboard stats
   */
  async getStats() {
    const [[{ total_products }]] = await pool.query(
      'SELECT COUNT(*) AS total_products FROM products'
    );
    const [[{ total_value }]] = await pool.query(
      'SELECT COALESCE(SUM(quantity * price), 0) AS total_value FROM products'
    );
    const [[{ low_stock_count }]] = await pool.query(
      `SELECT COUNT(*) AS low_stock_count FROM products WHERE quantity <= ${LOW_STOCK_THRESHOLD}`
    );
    const [[{ out_of_stock }]] = await pool.query(
      'SELECT COUNT(*) AS out_of_stock FROM products WHERE quantity = 0'
    );
    return { total_products, total_value, low_stock_count, out_of_stock };
  },

  async getLowStock() {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, s.name AS supplier_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.quantity <= ${LOW_STOCK_THRESHOLD}
       ORDER BY p.quantity ASC
       LIMIT 10`
    );
    return rows;
  },
};

module.exports = Product;
