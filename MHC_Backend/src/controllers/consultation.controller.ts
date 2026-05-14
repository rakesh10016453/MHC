import { Request, Response } from 'express';
import { CONSULTATION_BILLING_QUERY } from '../queries/consultation.queries';

export async function getConsultations(req: Request, res: Response) {
  try {
    const { uhid, startDate, endDate } = req.query;

    // TODO: Replace mock with actual DB queries using CONSULTATION_BILLING_QUERY
    res.json([]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
