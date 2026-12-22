import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { limit } from '../middleware/rateLimit.js';

const router = Router();

router.post('/register', limit(10, 15, 'registration attempts'), validate('register'), auth.register);
router.post('/login', limit(20, 15, 'login attempts', undefined, true), validate('login'), auth.login);
router.post('/forgotpassword', limit(10, 15, 'recovery requests'), validate('forgot'),
  limit(3, 15, 'recovery requests', req => req.body.email), auth.forgotPassword);
router.put('/resetpassword/:resettoken', limit(12, 15, 'password reset attempts'),
  validate('token', 'params'), validate('reset'), auth.resetPassword);

router.get('/me', protect, auth.getMe);
router.post('/refresh', limit(120, 1, 'session refresh requests'), auth.refresh);
router.post('/logout', auth.logout);
router.put('/updatedetails', protect, validate('details'), auth.updateDetails);
router.put('/updatepassword', protect, validate('changePassword'), auth.updatePassword);

export default router;
