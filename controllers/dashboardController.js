const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');

/**
 * GET /api/dashboard
 * Returns aggregated stats for the dashboard
 */
const getDashboard = async (req, res, next) => {
  try {
    const [stats, lowStock, recentActivity, categories, suppliers] = await Promise.all([
      Product.getStats(),
      Product.getLowStock(),
      Transaction.getRecent(10),
      Category.getAll(),
      Supplier.getAll(),
    ]);

    res.json({
      success: true,
      stats: {
        ...stats,
        total_categories: categories.length,
        total_suppliers: suppliers.length,
      },
      low_stock_items: lowStock,
      recent_activity: recentActivity,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
