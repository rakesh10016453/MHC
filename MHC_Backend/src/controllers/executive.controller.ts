import { Request, Response } from 'express';

export async function getExecutiveSummary(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json({
      totalPackage: 63,
      totalRegistration: 63,
      vip: 25,
      newRegistration: 25,
      oldRegistration: 38,
      lab: { totalTest: 1005, samplesCollected: 982, samplesACK: 959, resultVerified: 574 },
      rad: { totalTest: 167, samplesACK: 155, resultVerified: 60 },
      consultation: { arrivalMarking: 0, formSubmission: 0 },
      packageStatus: { completed: 0, pending: 63 },
      oldVsNew: { old: 38, new: 25 },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getExecutivePackageCount(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json([
      { name: 'AIG ADVANCED WELLNESS PACKAGE FEMALE', count: 6, avgTime: '03:37' },
      { name: 'AIG ADVANCED WELLNESS PACKAGE MALE', count: 13, avgTime: '03:52' },
      { name: 'AIG ESSENTIAL WELLNESS PACKAGE FEMALE', count: 16, avgTime: '03:33' },
      { name: 'AIG ESSENTIAL WELLNESS PACKAGE MALE', count: 28, avgTime: '03:43' },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getExecutiveTestCount(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json([
      { name: '2D ECHO', count: 63, avgTime: '03:42' },
      { name: '2D Mammography', count: 22, avgTime: '03:34' },
      { name: 'ANTI HCV (CLIA)', count: 63, avgTime: '03:42' },
      { name: 'BLOOD GROUPING AND RH TYPING', count: 63, avgTime: '03:42' },
      { name: 'BMD - Single Region (DEXA SCAN)', count: 19, avgTime: '03:47' },
      { name: 'CALCIUM LEVELS', count: 19, avgTime: '03:47' },
      { name: 'Cardiology', count: 19, avgTime: '03:47' },
      { name: 'CBP (COMPLETE BLOOD PICTURE)', count: 63, avgTime: '03:42' },
      { name: 'CUE (COMPLETE URINE EXAMINATION)', count: 63, avgTime: '03:42' },
      { name: 'Dental', count: 19, avgTime: '03:47' },
      { name: 'Dietetics', count: 63, avgTime: '03:42' },
      { name: 'Electrocardiography (ECG).', count: 63, avgTime: '03:42' },
      { name: 'ESR (ERYTHROCYTE SEDIMENTATION RATE)', count: 63, avgTime: '03:42' },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getExecutiveDaywiseCount(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json([
      { date: 'Mar 21', count: 40 },
      { date: 'Mar 23', count: 65 },
      { date: 'Mar 24', count: 78 },
      { date: 'Mar 25', count: 56 },
      { date: 'Mar 26', count: 65 },
      { date: 'Mar 27', count: 36 },
      { date: 'Mar 28', count: 63 },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
