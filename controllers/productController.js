const Product = require('../models/Product');

const getAll = async (req, res, next) => {
  try {
    const { search, category_id, low_stock, page, limit } = req.query;
    const result = await Product.getAll({
      search,
      category_id,
      low_stock: low_stock === 'true',
      page: page || 1,
      limit: limit || 20,
    });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const id = await Product.create(req.body);
    const product = await Product.findById(id);
    res.status(201).json({ success: true, message: 'Product created.', product });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const updated = await Product.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found.' });
    const product = await Product.findById(req.params.id);
    res.json({ success: true, message: 'Product updated.', product });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const deleted = await Product.delete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deleted.' });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await Product.getStats();
    res.json({ success: true, stats });
  } catch (error) {
    next(error);
  }
};

const getLowStock = async (req, res, next) => {
  try {
    const products = await Product.getLowStock();
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/export/csv
 * Export all products as CSV
 */
const exportCSV = async (req, res, next) => {
  try {
    const { products } = await Product.getAll({ limit: 10000 });

    const headers = ['ID', 'Name', 'SKU', 'Category', 'Quantity', 'Price', 'Supplier', 'Description', 'Created At'];
    const rows = products.map((p) => [
      p.id,
      `"${(p.name || '').replace(/"/g, '""')}"`,
      p.sku || '',
      `"${(p.category_name || '').replace(/"/g, '""')}"`,
      p.quantity,
      p.price,
      `"${(p.supplier_name || '').replace(/"/g, '""')}"`,
      `"${(p.description || '').replace(/"/g, '""')}"`,
      new Date(p.created_at).toISOString(),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getOne, create, update, remove, getStats, getLowStock, exportCSV };
