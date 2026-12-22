import { Router } from 'express';
import * as users from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { receiveAvatar } from '../services/uploadService.js';
import { limit } from '../middleware/rateLimit.js';

const router = Router();

router.use(protect);
router.get('/profile/me', users.getProfile);
router.put('/profile/me', validate('details'), users.updateProfile);
router.put('/avatar', limit(10, 15, 'avatar uploads', req => req.user.id), receiveAvatar, users.uploadAvatar);

router.use(authorize('admin'));
router.get('/', validate('list', 'query'), users.getUsers);
router.post('/', validate('create'), users.createUser);
router.get('/:id', validate('id', 'params'), users.getUser);
router.put('/:id', validate('id', 'params'), validate('update'), users.updateUser);
router.delete('/:id', validate('id', 'params'), users.deleteUser);

export default router;
