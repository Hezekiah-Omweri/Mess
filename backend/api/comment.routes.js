import express from 'express';
import { likeComment, updateComment, deleteComment } from '../controllers/moment.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/:id/like').put(protect, likeComment);
router.route('/:id').put(protect, updateComment).delete(protect, deleteComment);

export default router;