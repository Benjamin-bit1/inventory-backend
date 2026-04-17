const Supplier = require('../models/Supplier');

const getAll = async (req, res, next) => {
  try {
    const suppliers = await Supplier.getAll();
    res.json({ success: true, suppliers });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found.' });
    res.json({ success: true, supplier });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const id = await Supplier.create(req.body);
    const supplier = await Supplier.findById(id);
    res.status(201).json({ success: true, message: 'Supplier created.', supplier });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const updated = await Supplier.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Supplier not found.' });
    const supplier = await Supplier.findById(req.params.id);
    res.json({ success: true, message: 'Supplier updated.', supplier });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const deleted = await Supplier.delete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Supplier not found.' });
    res.json({ success: true, message: 'Supplier deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getOne, create, update, remove };
