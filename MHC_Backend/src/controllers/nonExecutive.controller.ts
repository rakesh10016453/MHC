import { Request, Response } from 'express';

export async function getNonExecutiveSummary(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json({
      totalPackage: 129,
      totalRegistration: 123,
      newRegistration: 42,
      oldRegistration: 81,
      lab: { totalTest: 1665, samplesCollected: 1562, samplesACK: 1397, resultVerified: 767 },
      rad: { totalTest: 264, samplesACK: 218, verified: 95 },
      packageStatus: { completed: 23, pending: 106 },
      oldVsNew: { old: 123, new: 42 },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getNonExecutivePackageCount(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json([
      { name: 'HEALTH CHECK UP PACKAGE', count: 20, avgTime: '03:00' },
      { name: 'MAJOR SURGICAL PROFILE', count: 7, avgTime: '02:16' },
      { name: 'LIVER MHC', count: 8, avgTime: '02:25' },
      { name: 'Chronic Liver Disease (CLD) - Follow up', count: 9, avgTime: '02:56' },
      { name: 'LIVER RECIPIENT PACKAGE', count: 1, avgTime: '00:23' },
      { name: 'IRDA Executive Health Check Female', count: 1, avgTime: '02:28' },
      { name: 'IRDA Executive Health Check Male Over 40Y', count: 1, avgTime: '02:28' },
      { name: 'AHC -FEMALE GRANULES PKG', count: 1, avgTime: '03:13' },
      { name: 'MINOR SURGICAL PROFILE', count: 2, avgTime: '01:12' },
      { name: 'AHC - MALE GRANULES PKG', count: 1, avgTime: '03:18' },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getNonExecutiveTestCount(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json([
      { name: 'CBP (COMPLETE BLOOD PICTURE)', count: 58, avgTime: '02:44' },
      { name: 'LFT (LIVER FUNCTION TEST)', count: 53, avgTime: '02:52' },
      { name: 'HBsAg (CLIA)', count: 47, avgTime: '02:39' },
      { name: 'USG ABDOMEN', count: 43, avgTime: '03:03' },
      { name: 'RFT-RENAL FUNCTION TESTS (UREA, CREAT, ELECT)', count: 40, avgTime: '03:02' },
      { name: 'Electrocardiography (ECG).', count: 38, avgTime: '02:50' },
      { name: 'BLOOD GROUPING AND RH TYPING', count: 37, avgTime: '02:44' },
      { name: 'X-RAY CHEST PA VIEW', count: 37, avgTime: '02:51' },
      { name: 'HBA1C', count: 36, avgTime: '02:57' },
      { name: 'LIPID PROFILE', count: 36, avgTime: '02:58' },
      { name: '2D ECHO', count: 35, avgTime: '02:57' },
      { name: 'CUE (COMPLETE URINE EXAMINATION)', count: 30, avgTime: '02:57' },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
