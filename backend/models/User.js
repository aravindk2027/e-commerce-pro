const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'customer' }
}, { timestamps: true });

// ✅ MODERN ASYNC MIDDLEWARE (No 'next' needed in the params)
userSchema.pre('save', async function() {
  // If the password hasn't changed, don't re-hash it
  if (!this.isModified('password')) return;
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    // In modern Mongoose async middleware, you don't need to call next()
    // Just returning or finishing the function acts as 'next'
  } catch (err) {
    throw new Error(err);
  }
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema);