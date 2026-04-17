const Supplier = require('../models/Supplier');
const Product = require('../models/Product');

const getAll = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 });
    
    // Get product count for each supplier
    const suppliersWithCount = await Promise.all(
      suppliers.map(async (supplier) => {
        const product_count = await Product.countDocuments({ supplier_id: supplier._id });
        return {
          ...supplier.toObject(),
          product_count,
        };
      })
    );
    
    res.json({ success: true, suppliers: suppliersWithCount });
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
    const supplier = await Supplier.create(req.body);
    res.status(201).json({ success: true, message: 'Supplier created.', supplier });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found.' });
    res.json({ success: true, message: 'Supplier updated.', supplier });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found.' });
    res.json({ success: true, message: 'Supplier deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getOne, create, update, remove };
