import asyncHandler from 'express-async-handler';
import cloudinary from '../config/cloudinary.js';

/**
 * @desc    Upload a file for a chat message
 * @route   POST /api/files/upload
 * @access  Private
 */
export const uploadFile = asyncHandler(async (req, res) => {
  const file = req.file;

  if (!file) {
    res.status(400);
    throw new Error('No file uploaded.');
  }

  try {
    // Convert buffer to data URI for Cloudinary upload
    const b64 = Buffer.from(file.buffer).toString('base64');
    const dataURI = `data:${file.mimetype};base64,${b64}`;

    const uploadResult = await cloudinary.uploader.upload(dataURI, {
      resource_type: 'auto', // Let Cloudinary detect the file type
      folder: 'chat_files',
    });

    res.status(201).json({
      message: 'File uploaded successfully',
      fileUrl: uploadResult.secure_url,
      fileType: uploadResult.resource_type, // 'image', 'video', or 'raw'
      mimeType: file.mimetype, // e.g., 'application/pdf', 'image/jpeg'
    });
  } catch (error) {
    console.error('Cloudinary upload failed:', error);
    res.status(500);
    throw new Error('Failed to upload file.');
  }
});