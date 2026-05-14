import { Router } from 'express';
import { getPatientDrilldown, getVipPatients } from '../controllers/patients.controller';

const router = Router();

router.get('/drilldown', getPatientDrilldown);
router.get('/vip', getVipPatients);

export default router;
