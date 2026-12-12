import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProjectBySlug,
  getProjects,
  updateProject,
} from '../controllers/projectController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { uploadImage, verifyImageFileSignature } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getProjects);
router.get('/:slug', getProjectBySlug);
router.post(
  '/',
  requireAdmin,
  uploadImage.single('image'),
  verifyImageFileSignature,
  createProject
);
router.put(
  '/:id',
  requireAdmin,
  uploadImage.single('image'),
  verifyImageFileSignature,
  updateProject
);
router.delete('/:id', requireAdmin, deleteProject);

export default router;
