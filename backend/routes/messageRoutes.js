import { Router } from 'express';
import {
  createMessage,
  deleteMessage,
  getMessages,
  markMessageRead,
} from '../controllers/messageController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { contactLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.post('/', contactLimiter, createMessage);
router.get('/', requireAdmin, getMessages);
router.patch('/:id/read', requireAdmin, markMessageRead);
router.delete('/:id', requireAdmin, deleteMessage);

export default router;
