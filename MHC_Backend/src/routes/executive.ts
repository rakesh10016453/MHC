import { Router } from 'express';
import {
  getExecutiveSummary,
  getExecutivePackageCount,
  getExecutiveTestCount,
  getExecutiveDaywiseCount,
} from '../controllers/executive.controller';

const router = Router();

router.get('/summary', getExecutiveSummary);
router.get('/package-count', getExecutivePackageCount);
router.get('/test-count', getExecutiveTestCount);
router.get('/daywise-count', getExecutiveDaywiseCount);

export default router;
