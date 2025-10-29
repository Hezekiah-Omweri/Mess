import express from 'express';
import { protect, hasRole } from '../middleware/auth.middleware.js';
import {
  requestWithdrawal,
  getMyWithdrawalRequests,
  getWithdrawalRequests,
  updateWithdrawalStatus,
  getGroupWithdrawalRequests,
} from '../controllers/withdrawal.controller.js';

const router = express.Router();

router.route('/')
  .post(protect, requestWithdrawal) // Authorization handled in controller
  .get(protect, getWithdrawalRequests); // Authorization handled in controller

router.route('/my-requests').get(protect, getMyWithdrawalRequests);

router.route('/:id')
  .put(protect, updateWithdrawalStatus); // Authorization handled in controller

router.route('/group/:id')
  .get(protect, getGroupWithdrawalRequests);

export default router;