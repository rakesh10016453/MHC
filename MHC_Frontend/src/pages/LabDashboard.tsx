import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FlaskConical, RadioTower, Stethoscope } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import DateFilter from '../components/DateFilter';
import ServiceTable from '../components/ServiceTable';
import LoadingSpinner from '../components/LoadingSpinner';
import { getLocalIsoDate } from '../lib/utils';

const today = getLocalIsoDate();

const tabs = [
  {
    id: 'lab',
    label: 'Lab',
    icon: FlaskConical,
    columns: [
      { key: 'testName', header: 'Test Name' },
      { key: 'resultStatus', header: 'Result Status' },
      { key: 'tat', header: 'TAT' },
      { key: 'sampleCollection', header: 'Sample Collection' },
      { key: 'sampleDispatch', header: 'Sample Dispatch' },
      { key: 'sampleAck', header: 'Sample Acknowledge' },
      { key: 'reportSaved', header: 'Report Saved' },
      { key: 'resultAuth', header: 'Report Verified' },
    ],
  },
  {
    id: 'radiology',
    label: 'Radiology',
    icon: RadioTower,
    columns: [
      { key: 'testName', header: 'Test Name' },
      { key: 'resultStatus', header: 'Result Status' },
      { key: 'tat', header: 'TAT' },
      { key: 'sampleCollection', header: 'Sample Collection' },
      { key: 'sampleDispatch', header: 'Sample Dispatch' },
      { key: 'sampleAck', header: 'Sample Acknowledge' },
      { key: 'reportSaved', header: 'Report Saved' },
      { key: 'resultAuth', header: 'Report Verified' },
    ],
  },
  {
    id: 'consultation',
    label: 'Consultation',
    icon: Stethoscope,
    columns: [
      { key: 'testName', header: 'Test Name' },
      { key: 'resultStatus', header: 'Result Status' },
      { key: 'tat', header: 'TAT' },
      { key: 'sampleCollection', header: 'Sample Collection' },
      { key: 'sampleDispatch', header: 'Sample Dispatch' },
      { key: 'sampleAck', header: 'Sample Acknowledge' },
      { key: 'reportSaved', header: 'Report Saved' },
      { key: 'resultAuth', header: 'Report Verified' },
    ],
  },
];

export default function LabDashboard() {
  const [activeTab, setActiveTab] = useState('lab');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const currentTab = tabs.find(t => t.id === activeTab)!;

  const [labData, setLabData] = useState<any>({ lab: [], radiology: [], consultation: [] });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(() => {
    const qs = `startDate=${startDate}&endDate=${endDate}`;
    fetch(`/api/lab/dashboard?${qs}`)
      .then(r => r.json())
      .then(d => { setLabData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [startDate, endDate]);

  useEffect(() => { fetchData(); const id = setInterval(fetchData, 30000); return () => clearInterval(id); }, [fetchData]);

  if (loading) return <LoadingSpinner message="Loading Lab Dashboard..." fullScreen />;

  return (
    <div>
      <PageHeader title="Lab Dashboard" backTo="/">
        <DateFilter startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} />
      </PageHeader>

      <div className="page-content">
        {/* Tab Bar */}
        <div style={{
          display: 'flex',
          gap: 6,
          marginBottom: 12,
          background: 'rgba(255,255,255,0.7)',
          backdropFilter: 'blur(12px)',
          padding: '4px',
          borderRadius: '0.75rem',
          border: '1px solid rgba(21, 91, 126,0.08)',
          boxShadow: '0 2px 12px rgba(21, 91, 126,0.05)',
          width: 'fit-content',
        }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 16px',
                  borderRadius: '0.75rem',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  transition: 'color 0.2s',
                  background: 'transparent',
                  color: isActive ? '#155b7e' : '#64748B',
                  zIndex: 1,
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="tab-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '0.75rem',
                      background: 'linear-gradient(135deg, rgba(255,255,255,0.99) 0%, rgba(220,234,255,0.95) 100%)',
                      boxShadow: '0 4px 16px rgba(21, 91, 126,0.12), inset 0 1px 0 rgba(255,255,255,1)',
                      border: '1px solid rgba(21, 91, 126,0.1)',
                      zIndex: -1,
                    }}
                  />
                )}
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          >
            <ServiceTable
              title={currentTab.label + ' Dashboard'}
              columns={currentTab.columns}
              data={labData[activeTab] || []}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
