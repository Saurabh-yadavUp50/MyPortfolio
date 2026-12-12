import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { uploadImage, verifyImageFileSignature } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getProfile);
router.put(
  '/',
  requireAdmin,
  uploadImage.single('profileImage'),
  verifyImageFileSignature,
  updateProfile
);

export default router;
