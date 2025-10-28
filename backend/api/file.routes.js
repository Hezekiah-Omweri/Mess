import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { uploadFile } from '../controllers/file.controller.js';
import multer from 'multer';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Route for uploading a single file
router.route('/upload').post(protect, upload.single('file'), uploadFile);

export default router;