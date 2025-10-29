import express from 'express';
import {
  createCommunityGroup,
  getCommunityGroups,
  getCommunityGroupById,
  updateCommunityGroup,
  deleteCommunityGroup,
  addMemberToGroup,
  removeMemberFromGroup,
} from '../controllers/communityGroup.controller.js';
import { protect, hasRole } from '../middleware/auth.middleware.js'; // Import hasRole
import { getCreatorCommunityGroupTotals } from '../controllers/communityGroup.controller.js';

const router = express.Router();

router.route('/create').post(protect, hasRole('admin', 'creator'), createCommunityGroup); // Add hasRole middleware
router.route('/')
  .get(protect, getCommunityGroups);

router.route('/:id')
  .get(protect, getCommunityGroupById)
  .put(protect, updateCommunityGroup)
  .delete(protect, deleteCommunityGroup);

router.route('/:id/members')
  .post(protect, addMemberToGroup);

router.route('/:id/members/:userId')
  .delete(protect, removeMemberFromGroup);

router.route('/creator/:id/totals').get(protect, getCreatorCommunityGroupTotals);

export default router;
