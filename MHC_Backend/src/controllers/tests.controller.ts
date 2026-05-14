import { Request, Response } from 'express';

export async function getTestDrilldown(req: Request, res: Response) {
  try {
    const { uhid, startDate, endDate } = req.query;

    // TODO: Replace mock with actual DB queries
    res.json([
      {
        uhid: 'AIGB.40000893', name: 'KHAJA MOINUDDIN', gender: 'Male', age: 76,
        packageName: 'HEALTH CHECK UP PACKAGE',
        tests: [
          { testName: '2D ECHO', resultStatus: 'Verified', tat: '02:16', arrivalTime: '', sampleDispatch: '', sampleAck: '00:00', reportSaved: '', resultAuth: '02:16' },
          { testName: 'BLOOD GROUPING AND RH TYPING', resultStatus: 'Verified', tat: '01:23', arrivalTime: '00:00', sampleDispatch: '00:33', sampleAck: '00:50', reportSaved: '00:00', resultAuth: '00:00' },
          { testName: 'CBP (COMPLETE BLOOD PICTURE)', resultStatus: 'Verified', tat: '02:21', arrivalTime: '00:00', sampleDispatch: '00:27', sampleAck: '00:29', reportSaved: '00:00', resultAuth: '00:00' },
          { testName: 'CUE (COMPLETE URINE EXAMINATION)', resultStatus: 'Verified', tat: '02:50', arrivalTime: '00:00', sampleDispatch: '01:51', sampleAck: '00:11', reportSaved: '00:47', resultAuth: '00:00' },
          { testName: 'Electrocardiography (ECG).', resultStatus: 'Not Verified', tat: '03:45', arrivalTime: '', sampleDispatch: '', sampleAck: '', reportSaved: '', resultAuth: '' },
          { testName: 'ESR (ERYTHROCYTE SEDIMENTATION RATE)', resultStatus: 'Verified', tat: '02:21', arrivalTime: '00:00', sampleDispatch: '00:27', sampleAck: '00:29', reportSaved: '01:25', resultAuth: '00:00' },
          { testName: 'FBS (FASTING BLOOD SUGAR)', resultStatus: 'Verified', tat: '02:31', arrivalTime: '00:00', sampleDispatch: '00:16', sampleAck: '00:56', reportSaved: '01:18', resultAuth: '00:00' },
          { testName: 'HBA1C', resultStatus: 'Verified', tat: '02:31', arrivalTime: '00:00', sampleDispatch: '00:16', sampleAck: '00:56', reportSaved: '01:18', resultAuth: '00:00' },
          { testName: 'HBsAg (CLIA)', resultStatus: 'Verified', tat: '02:55', arrivalTime: '00:00', sampleDispatch: '00:29', sampleAck: '00:18', reportSaved: '02:00', resultAuth: '00:07' },
          { testName: 'LFT (LIVER FUNCTION TEST)', resultStatus: 'Verified', tat: '02:30', arrivalTime: '00:00', sampleDispatch: '00:16', sampleAck: '00:56', reportSaved: '01:18', resultAuth: '00:00' },
        ],
      },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getTestDrilldownByTest(req: Request, res: Response) {
  try {
    const { testName, startDate, endDate } = req.query;

    // TODO: Replace mock with actual DB queries
    res.json([
      { uhid: 'AIGB.40000893', name: 'KHAJA MOINUDDIN', gender: 'Male', age: 76, packageName: 'HEALTH CHECK UP PACKAGE', testName: 'LIPID PROFILE', resultStatus: 'Verified', tat: '02:31', arrivalTime: '00:00', sampleDispatch: '00:16', sampleAck: '00:56', reportSaved: '01:18', resultAuth: '00:00' },
      { uhid: 'AIGB.40014005', name: 'HARADHAN DAS', gender: 'Male', age: 45, packageName: 'HEALTH CHECK UP PACKAGE', testName: 'LIPID PROFILE', resultStatus: 'Not Verified', tat: '01:48', arrivalTime: '00:00', sampleDispatch: '00:25', sampleAck: '00:37', reportSaved: '', resultAuth: '' },
      { uhid: 'AIGB.40014016', name: 'MAREPALLY SANTHOSHA', gender: 'Female', age: 49, packageName: 'HEALTH CHECK UP PACKAGE', testName: 'LIPID PROFILE', resultStatus: 'Not Verified', tat: '02:45', arrivalTime: '00:00', sampleDispatch: '00:20', sampleAck: '00:32', reportSaved: '00:42', resultAuth: '' },
      { uhid: 'AIGB.40014017', name: 'SRINIVAS REDDY MAREPALLY', gender: 'Male', age: 51, packageName: 'AIG ESSENTIAL WELLNESS PACKAGE MALE', testName: 'LIPID PROFILE', resultStatus: 'Not Verified', tat: '02:46', arrivalTime: '00:00', sampleDispatch: '00:24', sampleAck: '00:31', reportSaved: '00:37', resultAuth: '' },
    ]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
