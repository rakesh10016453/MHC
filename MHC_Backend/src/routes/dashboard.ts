import { Router } from 'express';
import {
  getSummary,
  getPackageCount,
  getTestCount,
  getDaywiseCount,
} from '../controllers/dashboard.controller';

const router = Router();

router.get('/summary', getSummary);
router.get('/package-count', getPackageCount);
router.get('/test-count', getTestCount);
router.get('/daywise-count', getDaywiseCount);

export default router;
