const Category = require('../models/Category');

const getAll = async (req, res, next) => {
  try {
    const categories = await Category.getAll();
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { name } = req.body;
    const id = await Category.create(name);
    const category = await Category.findById(id);
    res.status(201).json({ success: true, message: 'Category created.', category });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { name } = req.body;
    const updated = await Category.update(req.params.id, name);
    if (!updated) return res.status(404).json({ success: false, message: 'Category not found.' });
    const category = await Category.findById(req.params.id);
    res.json({ success: true, message: 'Category updated.', category });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const deleted = await Category.delete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.json({ success: true, message: 'Category deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getOne, create, update, remove };
