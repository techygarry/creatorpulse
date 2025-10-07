import express from 'express';
import {
  createNewsletter,
  generateSocialPosts,
  getUserNewsletters,
  getNewsletter,
  sendNewsletterToList
} from '../controllers/newsletterController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.post('/', createNewsletter);
router.get('/', getUserNewsletters);
router.get('/:id', getNewsletter);
router.post('/:newsletterId/social-posts', generateSocialPosts);
router.post('/send', sendNewsletterToList);

export default router;
