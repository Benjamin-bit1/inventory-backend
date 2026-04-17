const Product = require('../models/Product');

const LOW_STOCK_THRESHOLD = 10;

const getAll = async (req, res, next) => {
  try {
    const { search, category_id, low_stock, page = 1, limit = 20 } = req.query;
    
    const query = {};
    
    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }
    
    // Category filter
    if (category_id) {
      query.category_id = category_id;
    }
    
    // Low stock filter
    if (low_stock === 'true') {
      query.quantity = { $lte: LOW_STOCK_THRESHOLD };
    }
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category_id', 'name')
        .populate('supplier_id', 'name')
        .sort({ createdAt: -1 })
        .limit(Number(limit))
        .skip(skip)
        .lean(),
      Product.countDocuments(query),
    ]);
    
    // Transform to match frontend expectations
    const transformedProducts = products.map(p => ({
      ...p,
      id: p._id,
      category_name: p.category_id?.name || null,
      supplier_name: p.supplier_id?.name || null,
      created_at: p.createdAt,
    }));
    
    res.json({
      success: true,
      products: transformedProducts,
      total,
      page: Number(page),
      limit: Number(limit),
    });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category_id', 'name')
      .populate('supplier_id', 'name')
      .lean();
      
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    
    // Transform to match frontend expectations
    const transformedProduct = {
      ...product,
      id: product._id,
      category_name: product.category_id?.name || null,
      supplier_name: product.supplier_id?.name || null,
      created_at: product.createdAt,
    };
    
    res.json({ success: true, product: transformedProduct });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    const populatedProduct = await Product.findById(product._id)
      .populate('category_id', 'name')
      .populate('supplier_id', 'name')
      .lean();
    
    const transformedProduct = {
      ...populatedProduct,
      id: populatedProduct._id,
      category_name: populatedProduct.category_id?.name || null,
      supplier_name: populatedProduct.supplier_id?.name || null,
      created_at: populatedProduct.createdAt,
    };
    
    res.status(201).json({ success: true, message: 'Product created.', product: transformedProduct });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('category_id', 'name')
      .populate('supplier_id', 'name')
      .lean();
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    
    const transformedProduct = {
      ...product,
      id: product._id,
      category_name: product.category_id?.name || null,
      supplier_name: product.supplier_id?.name || null,
      created_at: product.createdAt,
    };
    
    res.json({ success: true, message: 'Product updated.', product: transformedProduct });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, message: 'Product deleted.' });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const [total_products, valueResult, low_stock_count, out_of_stock] = await Promise.all([
      Product.countDocuments(),
      Product.aggregate([
        {
          $group: {
            _id: null,
            total_value: { $sum: { $multiply: ['$quantity', '$price'] } },
          },
        },
      ]),
      Product.countDocuments({ quantity: { $lte: LOW_STOCK_THRESHOLD } }),
      Product.countDocuments({ quantity: 0 }),
    ]);
    
    const total_value = valueResult.length > 0 ? valueResult[0].total_value : 0;
    
    res.json({
      success: true,
      stats: {
        total_products,
        total_value,
        low_stock_count,
        out_of_stock,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getLowStock = async (req, res, next) => {
  try {
    const products = await Product.find({ quantity: { $lte: LOW_STOCK_THRESHOLD } })
      .populate('category_id', 'name')
      .populate('supplier_id', 'name')
      .sort({ quantity: 1 })
      .limit(10)
      .lean();
    
    const transformedProducts = products.map(p => ({
      ...p,
      id: p._id,
      category_name: p.category_id?.name || null,
      supplier_name: p.supplier_id?.name || null,
      created_at: p.createdAt,
    }));
    
    res.json({ success: true, products: transformedProducts });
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
    const products = await Product.find()
      .populate('category_id', 'name')
      .populate('supplier_id', 'name')
      .limit(10000)
      .lean();

    const headers = ['ID', 'Name', 'SKU', 'Category', 'Quantity', 'Price', 'Supplier', 'Description', 'Created At'];
    const rows = products.map((p) => [
      p._id.toString(),
      `"${(p.name || '').replace(/"/g, '""')}"`,
      p.sku || '',
      `"${(p.category_id?.name || '').replace(/"/g, '""')}"`,
      p.quantity,
      p.price,
      `"${(p.supplier_id?.name || '').replace(/"/g, '""')}"`,
      `"${(p.description || '').replace(/"/g, '""')}"`,
      new Date(p.createdAt).toISOString(),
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
