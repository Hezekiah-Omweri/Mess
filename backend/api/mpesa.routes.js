import express from 'express';
import {
  getAccessToken,
  initiateSTKPush,
  mpesaCallback,
  getGroupContributions,
  downloadContributionsCSV,
} from '../controllers/mpesa.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/stkpush/:id')
  .post(protect, getAccessToken, initiateSTKPush);

router.route('/callback')
  .post(mpesaCallback);

router.route('/contributions/:id')
  .get(protect, getGroupContributions);

router.route('/contributions/:id/download')
  .get(protect, downloadContributionsCSV);

export default router;
