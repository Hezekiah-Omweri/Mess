import express from 'express';
import {
  updateUserRole,
  suspendUser,
  banUser,
  deleteUser,
  suspendUserWithdrawals,
  unsuspendUserWithdrawals,
  sendBroadcastMessage, // Import the new controller
} from '../controllers/admin.controller.js';
import { getReports, resolveReport } from '../controllers/moment.controller.js';
import { protect, hasRole } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes in this file are protected and require admin privileges
router.use(protect, hasRole('admin'));

// Report Management
router.get('/reports', getReports);
router.put('/reports/:id/resolve', resolveReport);

// User Management
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/suspend', suspendUser);
router.put('/users/:id/ban', banUser);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/suspend-withdrawals', suspendUserWithdrawals);
router.put('/users/:id/unsuspend-withdrawals', unsuspendUserWithdrawals);

// Broadcast Announcements
router.post('/broadcast', sendBroadcastMessage); // New route for sending broadcast messages

export default router;