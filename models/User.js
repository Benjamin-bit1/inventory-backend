const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  /**
   * Find a user by email
   */
  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  /**
   * Find a user by ID (without password)
   */
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Get all users (without passwords)
   */
  async getAll() {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  },

  /**
   * Create a new user with hashed password
   */
  async create({ name, email, password, role = 'staff' }) {
    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );
    return result.insertId;
  },

  /**
   * Compare plain password with hashed password
   */
  async comparePassword(plain, hashed) {
    return bcrypt.compare(plain, hashed);
  },

  /**
   * Update user role
   */
  async updateRole(id, role) {
    const [result] = await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    return result.affectedRows > 0;
  },
};

module.exports = User;
