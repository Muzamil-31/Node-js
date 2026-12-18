import multer from 'multer';
import ErrorResponse from '../utils/errorResponse.js';
import { errorResponse } from '../utils/apiResponse.js';

const { MulterError } = multer;

export default (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof ErrorResponse) return errorResponse(res, err.statusCode, err.message);
  if (err.code === 11000) return errorResponse(res, 409, 'Email already registered');
  if (err instanceof MulterError || err.type === 'entity.too.large') {
    const large = err.code === 'LIMIT_FILE_SIZE' || err.type === 'entity.too.large';
    return errorResponse(res, large ? 413 : 400, large ? 'Payload too large' : 'Invalid upload');
  }
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.status === 400) {
    return errorResponse(res, 400, 'Invalid request');
  }
  console.error('Request failed', err.name);
  return errorResponse(res, 500, 'Internal server error');
};
