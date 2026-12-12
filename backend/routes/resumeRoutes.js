import { Router } from 'express';
import {
  deleteResume,
  getActiveResume,
  uploadResume,
} from '../controllers/resumeController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { uploadPdf, verifyPdfFileSignature } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getActiveResume);
router.post(
  '/',
  requireAdmin,
  uploadPdf.single('resume'),
  verifyPdfFileSignature,
  uploadResume
);
router.delete('/', requireAdmin, deleteResume);

export default router;
