import { Router } from 'express';
import { getConsultations } from '../controllers/consultation.controller';

const router = Router();

router.get('/', getConsultations);

export default router;
