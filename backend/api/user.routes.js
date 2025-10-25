import express from 'express';
import {
  getUsers,
  getMyProfile, // Import the new controller
  getUserMoments,
  followUser,
  unfollowUser,
  getUserEarnings,
  purchaseVirtualCurrency,
  updateUserRole, // Import updateUserRole
  getUserProfileByUsername, // Import new controller
  updateUserProfile, // Import the new update controller
  updateAvatar, // Import updateAvatar
  upload, // Import upload
  getCreatorEarningsAnalytics, // Import the new analytics controller,
  checkUsername, // Import checkUsername
  searchUsers, // Import searchUsers
} from '../controllers/user.controller.js';
import { toggleTwoFactor } from '../controllers/auth.controller.js'; // Import from auth controller
import { protect, hasRole } from '../middleware/auth.middleware.js';
const router = express.Router();

// Specific routes should come before dynamic routes
router.route('/').get(protect, getUsers);
router.route('/search').get(protect, hasRole('admin'), searchUsers); // New route for admin user search
router.route('/my-profile').get(protect, getMyProfile); // New route for the logged-in user's profile
router.route('/profile').put(protect, updateUserProfile); // New route for updating the user's own profile
router.route('/profile/:username').get(protect, getUserProfileByUsername);
router.route('/avatar').put(protect, upload.single('avatar'), updateAvatar);
router.route('/creator/earnings-analytics').get(protect, hasRole('creator', 'admin'), getCreatorEarningsAnalytics);
router.route('/settings/toggle-2fa').put(protect, toggleTwoFactor); // New route for toggling 2FA
router.route('/check-username/:username').get(checkUsername); // Public route for checking username availability

// Dynamic routes should come after specific routes
router.route('/:id/moments').get(protect, getUserMoments);
router.route('/:id/follow').put(protect, followUser);
router.route('/:id/unfollow').put(protect, unfollowUser);
router.route('/:id/earnings').get(protect, getUserEarnings);
router.route('/:id/purchase-currency').put(protect, purchaseVirtualCurrency); // New route for purchasing virtual currency
router.route('/:id/role').put(protect, hasRole('admin'), updateUserRole); // This should be one of the last dynamic routes

export default router;
