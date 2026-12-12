import { Router } from 'express';
import {
  createEducation,
  deleteEducation,
  getEducationList,
  updateEducation,
} from '../controllers/educationController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getEducationList);
router.post('/', requireAdmin, createEducation);
router.put('/:id', requireAdmin, updateEducation);
router.delete('/:id', requireAdmin, deleteEducation);

export default router;
