const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAll, getRecent, create } = require('../controllers/transactionController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const txValidation = [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID is required.'),
  body('type').isIn(['in', 'out']).withMessage('Type must be "in" or "out".'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1.'),
];

router.get('/recent', authenticate, getRecent);
router.get('/', authenticate, getAll);
router.post('/', authenticate, txValidation, validate, create);

module.exports = router;
