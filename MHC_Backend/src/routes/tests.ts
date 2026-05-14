import { Router } from 'express';
import { getTestDrilldown, getTestDrilldownByTest } from '../controllers/tests.controller';

const router = Router();

router.get('/drilldown', getTestDrilldown);
router.get('/drilldown-by-test', getTestDrilldownByTest);

export default router;
