import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();

router.post('/register', validate('register'), auth.register);
router.post('/login', validate('login'), auth.login);
router.post('/forgotpassword', validate('forgot'), auth.forgotPassword);
router.put('/resetpassword/:resettoken', validate('token', 'params'), validate('reset'), auth.resetPassword);

router.get('/me', protect, auth.getMe);
router.post('/refresh', auth.refresh);
router.post('/logout', auth.logout);
router.put('/updatedetails', protect, validate('details'), auth.updateDetails);
router.put('/updatepassword', protect, validate('changePassword'), auth.updatePassword);

export default router;
