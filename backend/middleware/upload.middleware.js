import multer from 'multer';
import DatauriParser from 'datauri/parser.js';
import path from 'path';
import cloudinary from '../config/cloudinary.js';

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const parser = new DatauriParser();

const formatBufferToDataUri = (file) => {
    return parser.format(path.extname(file.originalname).toString(), file.buffer);
};

const uploadToCloudinary = async (file) => {
    const fileUri = formatBufferToDataUri(file).content;
    const result = await cloudinary.uploader.upload(fileUri, {
        folder: 'chat_files',
    });
    return result;
};

export { upload, uploadToCloudinary };