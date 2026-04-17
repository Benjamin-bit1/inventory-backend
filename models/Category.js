const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for product count
categorySchema.virtual('products', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'category_id',
});

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
