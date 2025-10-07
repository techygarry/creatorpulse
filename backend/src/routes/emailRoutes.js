import express from 'express';
import multer from 'multer';
import csv from 'csv-parser';
import fs from 'fs';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/parse-csv', authenticate, upload.single('file'), async (req, res) => {
  try {
    const emails = [];
    
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (row) => {
        // Assuming CSV has an 'email' column
        if (row.email) emails.push(row.email);
      })
      .on('end', () => {
        fs.unlinkSync(req.file.path);
        res.json({ emails });
      });
  } catch (error) {
    console.error('Parse CSV error:', error);
    res.status(500).json({ message: 'Failed to parse CSV' });
  }
});

export default router;
