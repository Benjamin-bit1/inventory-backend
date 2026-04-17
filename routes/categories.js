const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAll, getOne, create, update, remove } = require('../controllers/categoryController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

const nameValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required.'),
];

router.get('/', authenticate, getAll);
router.get('/:id', authenticate, getOne);
router.post('/', authenticate, nameValidation, validate, create);         // any logged-in user
router.put('/:id', authenticate, authorizeAdmin, nameValidation, validate, update);  // admin only
router.delete('/:id', authenticate, authorizeAdmin, remove);              // admin only

module.exports = router;
