import User from '../models/user.model.js'; // Ensure this path is correct
import asyncHandler from 'express-async-handler';
import generateToken from '../utils/generateToken.js';
import crypto from 'crypto'; // This is already here, which is good.
import sendEmail from '../utils/sendEmail.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = asyncHandler(async (req, res) => {
  const { name, username, email, password, phone, country } = req.body;

  // Basic validations
  if (!name || !username || !email || !password || !phone || !country) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  // Password length validation
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  // Phone number validation (basic)
  if (!/^\d+$/.test(phone)) {
    return res.status(400).json({ message: 'Phone number must be numeric' });
  }

  const userExistsByEmail = await User.findOne({ email });
  if (userExistsByEmail) {
    return res.status(400).json({ message: 'User with this email already exists' });
  }

  const userExistsByUsername = await User.findOne({ username });
  if (userExistsByUsername) {
    return res.status(400).json({ message: 'Username is already taken' });
  }

  const user = await User.create({
    name,
    username,
    email,
    password,
    phone,
    country,
    role: 'user' // default role
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token: generateToken(user._id)
    });
  } else {
    return res.status(400).json({ message: 'Invalid user data' });
  }
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // We must use .select('+password') to include the password hash in the result.
  // This also ensures we get a full Mongoose document with methods like .matchPassword().
  const user = await User.findOne({ email }).select('+password');

  // First, check if the user exists.
  if (!user) {
    // Use 401 for both non-existent user and wrong password for security
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  // If the user exists, then check the password.
  if (!(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  // Check if the user is banned or suspended before proceeding
  if (user.isBanned) {
    return res.status(403).json({ message: 'This account has been permanently banned.' });
  }

  if (user.isSuspended) {
    // You might want to check if the suspension has expired
    return res.status(403).json({ message: `This account is temporarily suspended. Reason: ${user.suspensionReason}` });
  }

  // If 2FA is not enabled for the user, log them in directly
  if (!user.isTwoFactorEnabled) {
    res.json({
      _id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      token: generateToken(user._id),
    });
    return; // Stop execution here
  }

  // --- 2FA Logic ---
  // 1. Generate a 6-digit code
  const twoFactorCode = Math.floor(100000 + Math.random() * 900000).toString();

  // 2. Set expiration (e.g., 10 minutes)
  const twoFactorCodeExpire = Date.now() + 10 * 60 * 1000;

  // 3. Save the code and expiration to the user document
  user.twoFactorCode = twoFactorCode;
  user.twoFactorCodeExpire = twoFactorCodeExpire;
  await user.save();

  // 4. Send the code via email
  try {
    await sendEmail({
      email: user.email,
      subject: 'Your Two-Factor Authentication Code',
      message: `Your 2FA code is: ${twoFactorCode}. It is valid for 10 minutes.`,
    });

    // 5. Respond to the client, indicating that 2FA is required
    res.status(200).json({
      message: '2FA code sent to your email. Please verify to continue.',
      requires2FA: true,
      userId: user._id, // Send userId to use in the verification step
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to send 2FA code. Please try logging in again.' });
  }
});

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = asyncHandler(async (req, res) => {
  // 1. Get user based on POSTed email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.status(404).json({ message: 'There is no user with that email address.' });
  }

  // 2. Generate the random reset token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false }); // Save the user with the new token fields

  // 3. Send it to user's email
  // The URL the user will click in the email
  const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

  const message = `Forgot your password? Click the link to reset your password: ${resetURL}\nIf you didn't forget your password, please ignore this email! This link is valid for 10 minutes.`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Your password reset token (valid for 10 min)',
      message,
    });

    res.status(200).json({
      status: 'success',
      message: 'Token sent to email!',
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    
    return res.status(500).json({ message: 'There was an error sending the email. Try again later!' });
  }
});

// @desc    Reset Password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
export const resetPassword = asyncHandler(async (req, res) => {
  // 1. Get user based on the token
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  // 2. If token has not expired, and there is a user, set the new password
  if (!user) {
    return res.status(400).json({ message: 'Token is invalid or has expired' });
  }

  // 3. Set new password
  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // 4. Log the user in, send JWT
  res.json({
    _id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    token: generateToken(user._id),
  });
});

// @desc    Verify Two Factor Code
// @route   POST /api/auth/verify-2fa
// @access  Public
export const verifyTwoFactorCode = asyncHandler(async (req, res) => {
  const { userId, twoFactorCode } = req.body;

  if (!userId || !twoFactorCode) {
    return res.status(400).json({ message: 'User ID and 2FA code are required' });
  }

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const isCodeValid = user.twoFactorCode === twoFactorCode;
  const isCodeExpired = user.twoFactorCodeExpire < Date.now();

  if (!isCodeValid || isCodeExpired) {
    return res.status(400).json({ message: 'Invalid or expired 2FA code' });
  }

  // Clear the 2FA code fields after successful verification
  user.twoFactorCode = undefined;
  user.twoFactorCodeExpire = undefined;
  await user.save();

  // If code is valid, generate JWT and log the user in
  res.json({
    _id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    token: generateToken(user._id),
  });
});

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  // This function should return the currently authenticated user's profile.
  // Add a check to ensure req.user is populated by the auth middleware.
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  const user = await User.findById(req.user._id).select('-password');
  if (user) {
    res.json(user);
  } else {
    return res.status(404).json({ message: 'User not found' });
  }
});

// @desc    Toggle Two-Factor Authentication for the logged-in user
// @route   PUT /api/users/toggle-2fa
// @access  Private
export const toggleTwoFactor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  // Toggle the boolean field
  user.isTwoFactorEnabled = !user.isTwoFactorEnabled;

  await user.save();

  res.json({
    message: `Two-Factor Authentication has been ${user.isTwoFactorEnabled ? 'enabled' : 'disabled'}.`,
    isTwoFactorEnabled: user.isTwoFactorEnabled,
  });
});

// @desc    Check if a username is available
// @route   GET /api/auth/check-username/:username
// @access  Public
export const checkUsername = asyncHandler(async (req, res) => {
  const { username } = req.params;

  const user = await User.findOne({ username });

  if (user) {
    res.json({ available: false });
  } else {
    res.json({ available: true });
  }
});
