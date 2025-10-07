import express from 'express';
import { sendOTP, verifyOTP } from '../controllers/authController.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.post('/send-otp', [
  body('email').isEmail().normalizeEmail(),
  validate
], sendOTP);

router.post('/verify-otp', [
  body('email').isEmail().normalizeEmail(),
  body('otp').isLength({ min: 6, max: 6 }),
  validate
], verifyOTP);

export default router;
