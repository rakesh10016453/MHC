import { Request, Response } from 'express';
import { queryHIS } from '../config/database';
import { queryEMR } from '../config/database';
import { MHC_HIS_QUERY } from '../queries/his.queries';
import { EMR1_QUERY } from '../queries/emr1.queries';
import { EMR2_QUERY } from '../queries/emr2.queries';
import {
  totalPatient,
  vipCount,
  packageCountGraph,
  billingDateCurrentDateNewAvg,
  tatAvg,
  formatTime,
  HISRow,
} from '../conditions/his.conditions';
import { emrStatus, EMR1Row } from '../conditions/emr1.conditions';

export async function getSummary(req: Request, res: Response) {
  try {
    const { startDate, endDate, type } = req.query;
    const sd = startDate || new Date().toISOString().split('T')[0];
    const ed = endDate || new Date().toISOString().split('T')[0];

    // TODO: Replace mock with actual DB queries when DB is accessible
    res.json({
      totalPackage: 129,
      totalRegistration: 123,
      oldRegistration: 81,
      newRegistration: 42,
      lab: { totalTest: 1665, samplesCollected: 1562, samplesACK: 1397, resultVerified: 767 },
      rad: { totalTest: 264, samplesACK: 217, resultVerified: 95 },
      consultation: { arrivalMarking: 0, formSubmission: 0 },
      packageStatus: { completed: 23, pending: 102 },
      oldVsNew: { old: 19, new: 4 },
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getPackageCount(req: Request, res: Response) {
  try {
    const { startDate, endDate } = req.query;

    // TODO: Replace mock with actual DB queries
    res.json([
      { name: 'AHC - MALE GRANULES PKG', count: 1, avgTime: '03:18' },
      { name: 'AHC -FEMALE GRANULES PKG', count: 1, avgTime: '03:13' },
      { name: 'AIG ESSENTIAL WELLNESS PACKAGE MALE', count: 28, avgTime: '03:41' },
      { name: 'CANCER SCREENING FEMALE PROFILE', count: 2, avgTime: '02:59' },
      { name: 'CANCER SCREENING MALE PROFILE', count: 2, avgTime: '03:30' },
      { name: 'Chronic Liver Disease (CLD) - Follow up', count: 9, avgTime: '02:56' },
      { name: 'Employees Annual Health Check Up Package', count: 3, avgTime: '01:33' },
      { name: 'HEALTH CHECK UP PACKAGE', count: 20, avgTime: '03:00' },
      { name: 'IRDA Executive Health Check Female', count: 1, avgTime: '02:28' },
      { name: 'IRDA Executive Health Check Male Over 40Y', count: 1, avgTime: '02:28' },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getTestCount(req: Request, res: Response) {
  try {
    const { service } = req.query;

    // TODO: Replace mock with actual DB queries
    res.json([
      { name: 'ANTI HCV (CLIA)', count: 63, avgTime: '03:40' },
      { name: 'BLOOD GROUPING AND RH TYPING', count: 63, avgTime: '03:40' },
      { name: 'CALCIUM LEVELS', count: 19, avgTime: '03:46' },
      { name: 'CBP (COMPLETE BLOOD PICTURE)', count: 63, avgTime: '03:40' },
      { name: 'CUE (COMPLETE URINE EXAMINATION)', count: 63, avgTime: '03:40' },
      { name: 'ESR (ERYTHROCYTE SEDIMENTATION RATE)', count: 63, avgTime: '03:40' },
      { name: 'FBS (FASTING BLOOD SUGAR)', count: 63, avgTime: '03:40' },
      { name: 'HBA1C', count: 63, avgTime: '03:40' },
      { name: 'HBsAg (CLIA)', count: 63, avgTime: '03:40' },
      { name: 'HIV (CLIA)', count: 63, avgTime: '03:40' },
      { name: 'LFT (LIVER FUNCTION TEST)', count: 19, avgTime: '03:40' },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getDaywiseCount(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json([
      { date: 'Mar 21', count: 118 },
      { date: 'Mar 22', count: 1 },
      { date: 'Mar 23', count: 296 },
      { date: 'Mar 24', count: 236 },
      { date: 'Mar 25', count: 209 },
      { date: 'Mar 26', count: 195 },
      { date: 'Mar 27', count: 178 },
      { date: 'Mar 28', count: 129 },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
