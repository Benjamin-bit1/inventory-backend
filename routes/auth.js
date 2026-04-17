const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, getMe, getUsers, updateUserRole } = require('../controllers/authController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  ],
  validate,
  register
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validate,
  login
);

// Get current user
router.get('/me', authenticate, getMe);

// Admin: get all users
router.get('/users', authenticate, authorizeAdmin, getUsers);

// Admin: update user role
router.patch('/users/:id/role', authenticate, authorizeAdmin, updateUserRole);

module.exports = router;
