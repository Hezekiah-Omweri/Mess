import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true },
    country: { type: String, required: true },
    phone: { type: String, required: true },
    password: { type: String, required: true, select: false }, // Hide by default
    passwordResetToken: String,
    passwordResetExpires: Date,
    twoFactorCode: String,
    twoFactorCodeExpire: Date,
    isTwoFactorEnabled: { type: Boolean, default: false },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    balance: { type: Number, default: 0 }, // For monetization
    role: { type: String, enum: ['user', 'creator', 'admin'], default: 'user' },
    avatar: { type: String, default: '' }, // Profile picture URL
    bio: { type: String, default: '', maxlength: 250 }, // User bio
    // Admin control fields
    isSuspended: { type: Boolean, default: false },
    suspensionReason: { type: String, default: '' },
    suspensionExpiresAt: { type: Date },
    isBanned: { type: Boolean, default: false },
    banReason: { type: String, default: '' },
    bannedAt: { type: Date },
    // User status for chat
    status: { type: String, enum: ['online', 'offline', 'away'], default: 'offline' },
    lastActive: { type: Date, default: Date.now },
    // Withdrawal control
    withdrawalsSuspended: { type: Boolean, default: false },
    withdrawalSuspensionReason: { type: String, default: '' },
    withdrawalSuspensionExpiresAt: { type: Date },
  },
  { timestamps: true }
);

// Add password hashing before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to generate and hash password reset token
userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');

  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Set token to expire in 10 minutes
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  // Return the unhashed token to be sent via email
  return resetToken;
};

const User = mongoose.model("User", userSchema);

export default User;