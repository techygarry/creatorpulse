import express from 'express';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// This would be admin-only in production
router.get('/', authenticate, async (req, res) => {
  const contentController = await import('../controllers/contentController.js');
  contentController.getAvailableCategories(req, res);
});

export default router;
