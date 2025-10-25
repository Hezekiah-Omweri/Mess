import express from 'express';
import multer from 'multer';
import {
  getUploadSignature, // Import the new signature function
  createMoment,
  getAllMoments,
  getMomentById,
  updateMoment,
  deleteMoment,
  likeMoment,
  getCommentsForMoment,
  addCommentToMoment,
  sendGiftToMomentCreator,
  getDiscoverMoments,
  getCreatorGiftTotals,
  getCreatorGifts,
  addProductToMoment,
  pinCommentOnMoment, // Import the new controller
  getMomentsByCreator, // Import the controller for creator's moments
  reportMoment, // Import the new report controller
} from '../controllers/moment.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// The createMoment route needs multer to handle the video upload.
// We'll expect a single file with the field name 'videos'.
router
  .route('/')
  .get(protect, getAllMoments)
  .post(protect, upload.single('videos'), createMoment);

router.route('/upload-signature').post(protect, getUploadSignature); // New route for signatures
router.route('/discover').get(protect, getDiscoverMoments);
router.route('/:id').get(protect, getMomentById).put(protect, updateMoment).delete(protect, deleteMoment);
router.route('/:id/like').put(protect, likeMoment);
router.route('/:id/comments').get(protect, getCommentsForMoment);
router.route('/:id/comment').post(protect, addCommentToMoment);
router.route('/:id/gift').post(protect, sendGiftToMomentCreator);
router.route('/:id/pin-comment').put(protect, pinCommentOnMoment); // Add the new route
router.route('/:id/report').post(protect, reportMoment); // Add the new report route
router.route('/:id/product').post(protect, upload.single('image'), addProductToMoment);

router.route('/creator/:id/gifts/total').get(protect, getCreatorGiftTotals);
router.route('/creator/:id').get(protect, getMomentsByCreator); // New route for creator's moments
router.route('/creator/:id/gifts').get(protect, getCreatorGifts);

export default router;