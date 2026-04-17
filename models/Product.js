const mongoose = require('mongoose');

const LOW_STOCK_THRESHOLD = 10;

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  sku: {
    type: String,
    trim: true,
    sparse: true, // Allows multiple null values but unique non-null values
  },
  category_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: 0,
    default: 0,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0,
  },
  supplier_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
  },
  description: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for low stock status
productSchema.virtual('is_low_stock').get(function() {
  return this.quantity <= LOW_STOCK_THRESHOLD;
});

// Index for search optimization
productSchema.index({ name: 'text', sku: 'text' });
productSchema.index({ quantity: 1 });
productSchema.index({ category_id: 1 });

// Static methods
productSchema.statics.getLowStockThreshold = function() {
  return LOW_STOCK_THRESHOLD;
};

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
