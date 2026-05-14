import { Router } from 'express';
import {
  getNonExecutiveSummary,
  getNonExecutivePackageCount,
  getNonExecutiveTestCount,
} from '../controllers/nonExecutive.controller';

const router = Router();

router.get('/summary', getNonExecutiveSummary);
router.get('/package-count', getNonExecutivePackageCount);
router.get('/test-count', getNonExecutiveTestCount);

export default router;
