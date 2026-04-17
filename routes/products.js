const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAll, getOne, create, update, remove, getStats, getLowStock, exportCSV,
} = require('../controllers/productController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required.'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number.'),
];

router.get('/stats', authenticate, getStats);
router.get('/low-stock', authenticate, getLowStock);
router.get('/export/csv', authenticate, exportCSV);
router.get('/', authenticate, getAll);
router.get('/:id', authenticate, getOne);
router.post('/', authenticate, productValidation, validate, create);
router.put('/:id', authenticate, productValidation, validate, update);
router.delete('/:id', authenticate, authorizeAdmin, remove);

module.exports = router;
