import multer from 'multer';
import cloudinaryOptions, { cloudinary } from '../config/cloudinary.js';
import ErrorResponse from '../utils/errorResponse.js';

const receiveAvatar = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 0 }
}).single('avatar');

const uploadAvatar = async (file, userId) => {
  if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
    throw new ErrorResponse('Provide a JPEG, PNG or WebP avatar', 400);
  }
  const options = cloudinaryOptions(process.env);
  if (!options.cloud_name || !options.api_key || !options.api_secret) {
    throw new ErrorResponse('Avatar storage is not configured', 503);
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      ...options,
      resource_type: 'image',
      allowed_formats: ['jpg', 'png', 'webp'],
      public_id: 'avatars/' + userId,
      overwrite: true,
      transformation: [{ width: 512, height: 512, crop: 'limit' }]
    }, (error, result) => {
      if (error) return reject(new ErrorResponse('Avatar upload failed', 502));
      resolve(result.secure_url);
    });
    stream.on('error', reject);
    stream.end(file.buffer);
  });
};

export default { uploadAvatar };
export { receiveAvatar };
