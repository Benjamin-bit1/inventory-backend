const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAll, getOne, create, update, remove } = require('../controllers/supplierController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

const supplierValidation = [
  body('name').trim().notEmpty().withMessage('Supplier name is required.'),
  body('contact').trim().notEmpty().withMessage('Contact is required.'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email required.'),
];

router.get('/', authenticate, getAll);
router.get('/:id', authenticate, getOne);
router.post('/', authenticate, authorizeAdmin, supplierValidation, validate, create);
router.put('/:id', authenticate, authorizeAdmin, supplierValidation, validate, update);
router.delete('/:id', authenticate, authorizeAdmin, remove);

module.exports = router;
