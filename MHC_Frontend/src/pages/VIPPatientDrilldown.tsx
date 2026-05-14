import { useState, useEffect, useCallback } from 'react';
import PageHeader from '../components/PageHeader';
import DateFilter from '../components/DateFilter';
import DataTable from '../components/DataTable';
import { getLocalIsoDate } from '../lib/utils';

const columns = [
  { key: 'uhid', header: 'UHID/BillNo', render: (v: string) => <span style={{ fontWeight: 600, color: '#155b7e' }}>{v}</span> },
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
  { key: 'tat', header: 'TAT' },
  { key: 'lab', header: 'Lab' },
  { key: 'radiology', header: 'Radiology' },
  { key: 'consultation', header: 'Consultation' },
];

export default function VIPPatientDrilldown() {
  const today = getLocalIsoDate();
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [data, setData] = useState<any[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/patients/drilldown?startDate=${startDate}&endDate=${endDate}&type=vip`);
      if (res.ok) {
        const json = await res.json();
        setData(Array.isArray(json) ? json : []);
      }
    } catch { /* ignore */ }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 30000);
    return () => clearInterval(id);
  }, [fetchData]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <PageHeader title="VIP Patient Dashboard" backTo="/" vip>
        <DateFilter startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} />
      </PageHeader>

      <div className="page-content" style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <DataTable columns={columns} data={data} fullHeight />
      </div>
    </div>
  );
}
