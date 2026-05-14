import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import PageHeader from '../components/PageHeader';
import DateFilter from '../components/DateFilter';
import { getLocalIsoDate } from '../lib/utils';

const today = getLocalIsoDate();

const stepHeaders = ['Arrival Time', 'Sample Dispatch', 'Sample Acknowledge', 'Report Saved', 'Result Authorization'];

function getStatusBadge(status: string) {
  if (status === 'Verified') return 'badge-success';
  if (status === 'Not Acknowledged') return 'badge-warning';
  return 'badge-danger';
}

export default function TestDrilldownE() {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [searchParams] = useSearchParams();
  const uhid = searchParams.get('uhid') || '';

  const [patient, setPatient] = useState<any>(null);
  const [testData, setTestData] = useState<any[]>([]);

  const fetchData = useCallback(() => {
    if (!uhid) return;
    fetch(`/api/tests/drilldown?uhid=${encodeURIComponent(uhid)}&startDate=${startDate}&endDate=${endDate}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const p = data[0];
          setPatient({ uhid: p.uhid, name: p.name, gender: p.gender, age: p.age, packageName: p.packageName });
          setTestData(p.tests || []);
        }
      })
      .catch(() => {});
  }, [uhid, startDate, endDate]);

  useEffect(() => { fetchData(); const id = setInterval(fetchData, 30000); return () => clearInterval(id); }, [fetchData]);

  return (
    <div>
      <PageHeader title="Test Dashboard" backTo="/patient-drilldown-e">
        <DateFilter startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} />
      </PageHeader>

      <div className="page-content">
        <motion.div
          className="glass-card"
          style={{ overflow: 'auto' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ minWidth: 140 }}>UHID/BillNo<br/>Patient Name/<br/>Sex/Age</th>
                <th style={{ minWidth: 150 }}>Package Name</th>
                <th style={{ minWidth: 180 }}>Test Name</th>
                <th style={{ minWidth: 80 }}>Result Status</th>
                {stepHeaders.map(h => <th key={h} style={{ minWidth: 100, textAlign: 'center' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {testData.map((test, i) => (
                <motion.tr
                  key={test.testName}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  {i === 0 && patient && (
                    <>
                      <td rowSpan={testData.length} style={{ verticalAlign: 'top', borderRight: '2px solid #e2e8f0' }}>
                        <div style={{ fontWeight: 600, color: '#155b7e', fontSize: '0.85rem' }}>{patient.uhid}</div>
                        <div style={{ fontWeight: 700, marginTop: 4 }}>{patient.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#718096' }}>{patient.gender} / {patient.age}</div>
                      </td>
                      <td rowSpan={testData.length} style={{ verticalAlign: 'top', fontWeight: 600, borderRight: '2px solid #e2e8f0' }}>
                        {patient.packageName}
                      </td>
                    </>
                  )}
                  <td><div style={{ fontWeight: 500 }}>{test.testName}</div></td>
                  <td>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: test.tat > '02:00' ? '#155b7e' : '#155b7e' }}>
                      {test.tat}
                    </div>
                    <span className={`badge ${getStatusBadge(test.resultStatus)}`}>
                      {test.resultStatus}
                    </span>
                  </td>
                  {['arrivalTime', 'sampleDispatch', 'sampleAck', 'reportSaved', 'resultAuth'].map(key => {
                    const val = (test as any)[key];
                    return (
                      <td key={key} style={{ textAlign: 'center' }}>
                        {val !== undefined && val !== '' ? (
                          <div>
                            <span className="dot dot-green" />
                            <div style={{ fontSize: '0.72rem', color: '#4a5568', marginTop: 2 }}>{val}</div>
                          </div>
                        ) : (
                          <span className="dot dot-gray" />
                        )}
                      </td>
                    );
                  })}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </div>
    </div>
  );
}
