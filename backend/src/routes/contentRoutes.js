import express from 'express';
import { getContentByCategory, triggerScraping } from '../controllers/contentController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/category/:category', getContentByCategory);
router.post('/scrape', triggerScraping); // Admin only in production

export default router;
