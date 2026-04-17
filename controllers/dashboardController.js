const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');

const LOW_STOCK_THRESHOLD = 10;

/**
 * GET /api/dashboard
 * Returns aggregated stats for the dashboard
 */
const getDashboard = async (req, res, next) => {
  try {
    const [
      total_products,
      valueResult,
      low_stock_count,
      out_of_stock,
      lowStockProducts,
      recentTransactions,
      total_categories,
      total_suppliers,
    ] = await Promise.all([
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
      Product.find({ quantity: { $lte: LOW_STOCK_THRESHOLD } })
        .populate('category_id', 'name')
        .populate('supplier_id', 'name')
        .sort({ quantity: 1 })
        .limit(10)
        .lean(),
      Transaction.find()
        .populate('product_id', 'name')
        .populate('user_id', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Category.countDocuments(),
      Supplier.countDocuments(),
    ]);

    const total_value = valueResult.length > 0 ? valueResult[0].total_value : 0;

    // Transform low stock products
    const transformedLowStock = lowStockProducts.map(p => ({
      ...p,
      id: p._id,
      category_name: p.category_id?.name || null,
      supplier_name: p.supplier_id?.name || null,
      created_at: p.createdAt,
    }));

    // Transform recent transactions
    const transformedTransactions = recentTransactions.map(t => ({
      ...t,
      id: t._id,
      product_name: t.product_id?.name || null,
      user_name: t.user_id?.name || null,
      created_at: t.createdAt,
    }));

    res.json({
      success: true,
      stats: {
        total_products,
        total_value,
        low_stock_count,
        out_of_stock,
        total_categories,
        total_suppliers,
      },
      low_stock_items: transformedLowStock,
      recent_activity: transformedTransactions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
