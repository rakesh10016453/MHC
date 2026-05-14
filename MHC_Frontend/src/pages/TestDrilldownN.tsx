import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import PageHeader from '../components/PageHeader';
import DateFilter from '../components/DateFilter';
import { getLocalIsoDate } from '../lib/utils';

const today = getLocalIsoDate();

const stepHeaders = ['Arrival Time', 'Sample Dispatch', 'Sample Acknowledge', 'Report Saved', 'Result Authorization'];

export default function TestDrilldownN() {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [searchParams] = useSearchParams();
  const testNameParam = searchParams.get('testName') || '';

  const [patients, setPatients] = useState<any[]>([]);

  const fetchData = useCallback(() => {
    const params = new URLSearchParams({ startDate, endDate });
    if (testNameParam) params.set('testName', testNameParam);
    fetch(`/api/tests/drilldown-by-test?${params}`)
      .then(r => r.json())
      .then(data => setPatients(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [startDate, endDate, testNameParam]);

  useEffect(() => { fetchData(); const id = setInterval(fetchData, 30000); return () => clearInterval(id); }, [fetchData]);

  return (
    <div>
      <PageHeader title="Test Dashboard" backTo="/patient-drilldown-n">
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
                <th>Test Name</th>
                <th style={{ minWidth: 80 }}>Result Status</th>
                {stepHeaders.map(h => <th key={h} style={{ minWidth: 100, textAlign: 'center' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {patients.map((p, i) => (
                <motion.tr
                  key={p.uhid}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <td>
                    <div style={{ fontWeight: 600, color: '#155b7e', fontSize: '0.85rem' }}>{p.uhid}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#718096' }}>{p.gender} / {p.age}</div>
                  </td>
                  <td style={{ fontSize: '0.8rem' }}>{p.packageName}</td>
                  <td style={{ fontWeight: 500 }}>{p.testName}</td>
                  <td>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: p.tat > '03:00' ? '#155b7e' : '#155b7e' }}>
                      {p.tat}
                    </div>
                    <span className={`badge ${p.resultStatus === 'Verified' ? 'badge-success' : 'badge-danger'}`}>
                      {p.resultStatus}
                    </span>
                  </td>
                  {['arrivalTime', 'sampleDispatch', 'sampleAck', 'reportSaved', 'resultAuth'].map(key => {
                    const val = (p as any)[key];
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
