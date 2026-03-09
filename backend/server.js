const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // Added for security
require('dotenv').config();
// Initialize Stripe carefully
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

// 1. IMPORT MODELS
const Product = require('./models/Product'); 
const User = require('./models/User'); 
const Order = require('./models/Order'); 

// 2. IMPORT ROUTES
const aiRoutes = require('./routes/aiRoutes');

const app = express();

// Clean up any other "app.use(cors...)" lines and replace with this:
app.use(cors({
  origin: "*", // This tells the browser: "It's okay to talk to line 335"
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json()); // Essential for line 335 to send data to the backend
// 3. MIDDLEWARE
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 4. DATABASE CONNECTION
mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://admin:admin12345@shared.xcw10eh.mongodb.net/vibe-store')
  .then(() => console.log("🚀 Connected to MongoDB Successfully"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));

// 5. API ROUTES

// --- REGISTER (With Password Hashing) ---
 app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Check if user already exists to avoid 11000 error
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const user = new User({ name, email, password });
    await user.save();
    
    res.status(201).json({ success: true, message: "User created" });
  } catch (err) {
    console.error("❌ Registration Error:", err.message);
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
});
// --- LOGIN (With Secure Comparison) ---
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Securely compare the typed password with the hashed password in DB
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (isMatch) {
      res.json({ 
        success: true, 
        user: { id: user._id, name: user.name, role: user.role } 
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (err) {
    res.status(500).json({ message: "Login error", error: err.message });
  }
});

// --- STRIPE PAYMENT INTENT ---
app.post('/api/payment/create-intent', async (req, res) => {
  try {
    const { amount } = req.body;
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'inr',
      automatic_payment_methods: { enabled: true },
    });
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error("Stripe Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// --- ORDER ROUTES ---
// In your backend server.js
app.post('/api/orders', async (req, res) => {
    try {
        console.log("Order Data Received:", req.body); // This will show you what line 335 sent
        // ... your logic ...
        res.status(201).json({ success: true });
    } catch (error) {
        console.error("BACKEND CRASH ERROR:", error.message); // This prints to your terminal
        res.status(500).json({ error: error.message }); // This prints to your browser
    }
});

// --- PRODUCT ROUTES ---
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find({});
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use('/api/ai', aiRoutes);

// 6. START SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`⚡ Server running on port ${PORT}`);
});
// 1. Route for Admin to see ALL orders
app.get('/api/orders/all', async (req, res) => {
    try {
        // Replace 'Order' with your actual Database model name
        const orders = await Order.find({}); 
        res.status(200).json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch all orders" });
    }
});

// 2. Route for specific User orders
app.get('/api/orders/user/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const userOrders = await Order.find({ userId: id });
        res.status(200).json(userOrders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch user orders" });
    }
});