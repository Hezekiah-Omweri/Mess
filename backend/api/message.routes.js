import express from 'express';
import { sendMessage, allMessages } from '../controllers/message.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

const router = express.Router();

router.route('/').post(protect, upload.single('file'), sendMessage);
router.route('/:chatId').get(protect, allMessages);

export default router;
