import { useState, useEffect, useCallback } from 'react';
import PageHeader from '../components/PageHeader';
import DateFilter from '../components/DateFilter';
import DataTable from '../components/DataTable';
import { getLocalIsoDate } from '../lib/utils';

const today = getLocalIsoDate();

const columns = [
  {
    key: 'uhid', header: 'UHID/BillNo\nPatient Name',
    render: (_: any, row: any) => (
      <div>
        <div style={{ fontWeight: 600, color: '#155b7e' }}>{row.uhid}</div>
        <div style={{ fontSize: '0.8rem', color: '#4a5568' }}>{row.name}</div>
      </div>
    )
  },
  { key: 'billingDate', header: 'Bill Date' },
  { key: 'packageName', header: 'Package Name' },
  { key: 'arrivalMarking', header: 'Arrival Marking' },
  { key: 'formSubmission', header: 'Form Submission' },
  { key: 'status', header: 'Status' },
];

export default function Consultation() {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [uhid, setUhid] = useState('(None)');
  const [data, setData] = useState<any[]>([]);

  const fetchData = useCallback(() => {
    const params = new URLSearchParams({ startDate, endDate });
    if (uhid !== '(None)') params.set('uhid', uhid);
    fetch(`/api/consultation/?${params}`)
      .then(r => r.json())
      .then(d => setData(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, [startDate, endDate, uhid]);

  useEffect(() => { fetchData(); const id = setInterval(fetchData, 30000); return () => clearInterval(id); }, [fetchData]);

  return (
    <div>
      <PageHeader title="Consultation Dashboard" backTo="/">
        <div className="filter-group">
          <label>UHID</label>
          <select value={uhid} onChange={e => setUhid(e.target.value)} style={{ minWidth: 100 }}>
            <option>(None)</option>
          </select>
        </div>
        <DateFilter startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} />
      </PageHeader>

      <div className="page-content">
        <DataTable columns={columns} data={data} />
      </div>
    </div>
  );
}
