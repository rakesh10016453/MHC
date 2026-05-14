import { Request, Response } from 'express';

export async function getPatientDrilldown(req: Request, res: Response) {
  try {
    const { startDate, endDate, uhid, type } = req.query;

    // TODO: Replace mock with actual DB queries
    res.json([
      { uhid: 'AIGB.40000893', name: 'KHAJA MOINUDDIN', gender: 'Male', age: 76, packageName: 'HEALTH CHECK UP PACKAGE', billingDate: '2026-03-28 08:49', tat: '03:41', lab: '11 / 11', radiology: '2 / 4', consultation: '0 / 0' },
      { uhid: 'AIGB.40014005', name: 'HARADHAN DAS', gender: 'Male', age: 45, packageName: 'HEALTH CHECK UP PACKAGE', billingDate: '2026-03-28 10:41', tat: '01:49', lab: '4 / 11', radiology: '0 / 4', consultation: '0 / 0' },
      { uhid: 'AIGB.40014016', name: 'MAREPALLY SANTHOSHA', gender: 'Female', age: 49, packageName: 'HEALTH CHECK UP PACKAGE', billingDate: '2026-03-28 09:44', tat: '02:46', lab: '9 / 11', radiology: '1 / 4', consultation: '0 / 0' },
      { uhid: 'AIGB.40014017', name: 'SRINIVAS REDDY MAREPALLY', gender: 'Male', age: 51, packageName: 'AIG ESSENTIAL WELLNESS PACKAGE MALE', billingDate: '2026-03-28 09:44', tat: '02:46', lab: '11 / 15', radiology: '1 / 4', consultation: '0 / 2' },
      { uhid: 'AIGG.20063650', name: 'ANOWAR HUSSAIN .', gender: 'Male', age: 62, packageName: 'Chronic Liver Disease (CLD) - Follow up', billingDate: '2026-03-28 09:13', tat: '03:17', lab: '5 / 6', radiology: '1 / 1', consultation: '0 / 0' },
      { uhid: 'AIGG.20068188', name: 'MARY RANI SHIL .', gender: 'Female', age: 47, packageName: 'Chronic Liver Disease (CLD) - Follow up', billingDate: '2026-03-28 08:48', tat: '03:42', lab: '6 / 6', radiology: '1 / 1', consultation: '0 / 0' },
      { uhid: 'AIGG.20102116', name: 'K SIVAJI RAO .', gender: 'Male', age: 71, packageName: 'AIG ESSENTIAL WELLNESS PACKAGE MALE', billingDate: '2026-03-28 08:54', tat: '03:36', lab: '14 / 15', radiology: '2 / 4', consultation: '0 / 2' },
      { uhid: 'AIGG.20205567', name: 'ANANDAVALLI .', gender: 'Female', age: 68, packageName: 'MAJOR SURGICAL PROFILE', billingDate: '2026-03-28 09:08', tat: '03:22', lab: '9 / 13', radiology: '2 / 3', consultation: '0 / 0' },
      { uhid: 'AIGG.20257056', name: 'SRIBALLABH JAKHOTIA .', gender: 'Male', age: 60, packageName: 'Chronic Liver Disease (CLD) - Follow up', billingDate: '2026-03-28 09:47', tat: '02:43', lab: '5 / 6', radiology: '0 / 1', consultation: '0 / 0' },
      { uhid: 'AIGG.20297476', name: 'KAKARLA ANURADHA .', gender: 'Female', age: 63, packageName: 'HEALTH CHECK UP PACKAGE', billingDate: '2026-03-28 08:53', tat: '03:37', lab: '11 / 11', radiology: '2 / 4', consultation: '0 / 0' },
      { uhid: 'AIGG.20303643', name: 'MOONA RAYEES MALIK .', gender: 'Female', age: 56, packageName: 'MAJOR SURGICAL PROFILE', billingDate: '2026-03-28 10:36', tat: '01:53', lab: '1 / 13', radiology: '1 / 3', consultation: '0 / 0' },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getVipPatients(req: Request, res: Response) {
  try {
    // TODO: Replace mock with actual DB queries
    res.json([]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
