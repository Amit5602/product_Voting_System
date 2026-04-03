const mongoose = require('mongoose');

const analyticsEventSchema = new mongoose.Schema({
  type: { type: String, required: true }, // e.g., 'page_view', 'vote'
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  metadata: { type: Object, default: {} },
  ip: { type: String },
  userAgent: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('AnalyticsEvent', analyticsEventSchema);


