const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  category: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Category', 
    required: true
  },
  subcategory: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Subcategory', 
    required: true 
  },
  price: {
    type: Number, 
    required: false 
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [{
    type: String
  }],
  features: [{
    type: String
  }],
  targetMarket: {
    type: String,
    required: true
  },
  launchDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'voting', 'launched', 'cancelled'],
    default: 'draft'
  },
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default: 0
  },
  totalVotes: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});
productSchema.virtual('votePercentage').get(function() {
  if (this.totalVotes === 0) return 0;
  return Math.round((this.upvotes / this.totalVotes) * 100);
});
module.exports = mongoose.model('Product', productSchema);
