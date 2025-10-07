import express from 'express';
import { 
  getProfile, 
  updateCategories, 
  uploadEmailList,
  getEmailLists 
} from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/profile', getProfile);
router.put('/categories', updateCategories);
router.post('/email-lists', uploadEmailList);
router.get('/email-lists', getEmailLists);

export default router;
