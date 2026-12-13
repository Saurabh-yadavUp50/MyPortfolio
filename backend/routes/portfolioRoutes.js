import { Router } from 'express';
import { getPortfolioBundle } from '../controllers/portfolioController.js';

const router = Router();

router.get('/', getPortfolioBundle);

export default router;
