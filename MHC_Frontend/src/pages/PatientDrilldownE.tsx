import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import DateFilter from '../components/DateFilter';
import DataTable from '../components/DataTable';
import { getLocalIsoDate } from '../lib/utils';

const today = getLocalIsoDate();

const columns = [
  { key: 'uhid', header: 'UHID', render: (v: string) => <span style={{ fontWeight: 600, color: '#155b7e' }}>{v}</span> },
  {
    key: 'name', header: 'Patient Name/\nGender/Age',
    render: (_: any, row: any) => (
      <div>
        <div style={{ fontWeight: 700 }}>{row.name}</div>
        <div style={{ fontSize: '0.75rem', color: '#718096' }}>{row.gender} / {row.age}</div>
      </div>
    )
  },
  { key: 'packageName', header: 'Package Name', render: (v: string) => <span style={{ color: '#155b7e', fontWeight: 500 }}>{v}</span> },
  { key: 'billingDate', header: 'Billing Date' },
  {
    key: 'tat', header: 'TAT',
    render: (v: string, row: any) => <span className={row.tatColor === 'red' ? 'tat-red' : 'tat-green'} style={{ fontSize: '1.1rem' }}>{v}</span>
  },
  { key: 'lab', header: 'Lab' },
  { key: 'radiology', header: 'Radiology' },
  { key: 'consultation', header: 'Consultation' },
];

export default function PatientDrilldownE() {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [patients, setPatients] = useState<any[]>([]);
  const navigate = useNavigate();

  const fetchData = useCallback(() => {
    fetch(`/api/patients/drilldown?startDate=${startDate}&endDate=${endDate}&type=executive`)
      .then(r => r.json())
      .then(data => setPatients(data.map((p: any) => ({ ...p, tatColor: p.tat && p.tat > '03:00' ? 'red' : 'green' }))))
      .catch(() => {});
  }, [startDate, endDate]);

  useEffect(() => { fetchData(); const id = setInterval(fetchData, 30000); return () => clearInterval(id); }, [fetchData]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <PageHeader title="Patient Dashboard" backTo="/">
        <DateFilter startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} />
      </PageHeader>

      <div className="page-content" style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <DataTable
          columns={columns}
          data={patients}
          fullHeight
          onRowClick={(row) => navigate(`/test-drilldown-e?uhid=${row.uhid}`)}
        />
      </div>
    </div>
  );
}
