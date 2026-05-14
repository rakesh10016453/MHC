import { Router } from 'express';
import { getLabDashboard, getVipLab } from '../controllers/lab.controller';

const router = Router();

router.get('/dashboard', getLabDashboard);
router.get('/vip', getVipLab);

export default router;
