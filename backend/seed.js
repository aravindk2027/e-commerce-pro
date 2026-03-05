const mongoose = require('mongoose');
const Product = require('./models/Product');

// Replace <db_password> with your actual password
const mongoURI = "mongodb+srv://admin:admin12345@shared.xcw10eh.mongodb.net/vibe-store?retryWrites=true&w=majority&appName=Shared";

mongoose.connect(mongoURI)
  .then(() => console.log("🌱 Cloud Database connected for seeding..."))
  .catch(err => console.error("❌ Connection error:", err));

const seedProducts = [
  { 
    name: "Ultra-Light Running Shoes", 
    price: 89.99, 
    category: "Footwear", 
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
    description: "Breathable and lightweight for high-performance running."
  },
  { 
    name: "Noise Cancelling Headphones", 
    price: 199.50, 
    category: "Electronics", 
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    description: "High-fidelity audio with active noise cancellation."
  },
  { 
    name: "Minimalist Leather Backpack", 
    price: 129.00, 
    category: "Accessories", 
    image: "https://images.unsplash.com/photo-1547949003-9792a18a2601?w=500",
    description: "Genuine leather backpack for everyday commute."
  }
];

const seedDB = async () => {
  try {
    await Product.deleteMany({}); // Clears old data if any exists
    await Product.insertMany(seedProducts);
    console.log("✅ Database Seeded Successfully to Atlas!");
    process.exit(); // Close the process
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedDB();