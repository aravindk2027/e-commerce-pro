const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  stock: { type: Number, default: 10 }, // Ensure this matches req.body.stock
  category: { type: String, default: "All" },
  createdAt: { type: Date, default: Date.now }
});

// Instead of: module.exports = mongoose.model('Product', productSchema);

// Use this "Safe Export" logic:
module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);


