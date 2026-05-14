import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import GlowBackground from './components/GlowBackground';
import { getLocalIsoDate } from './lib/utils';
import MHCDashboard from './pages/MHCDashboard';
import PatientDrilldown from './pages/PatientDrilldown';
import PatientDrilldownN from './pages/PatientDrilldownN';
import PatientDrilldownE from './pages/PatientDrilldownE';
import VIPPatientDrilldown from './pages/VIPPatientDrilldown';
import LabDashboard from './pages/LabDashboard';
import LabDashboardN from './pages/LabDashboardN';
import LabDashboardE from './pages/LabDashboardE';
import TestDrilldown from './pages/TestDrilldown';
import TestDrilldownN from './pages/TestDrilldownN';
import TestDrilldownE from './pages/TestDrilldownE';

export default function App() {
  useEffect(() => {
    const today = getLocalIsoDate();
    const qs = `startDate=${today}&endDate=${today}`;
    fetch(`/api/dashboard/summary?${qs}`).catch(() => {});
    fetch(`/api/executive/summary?${qs}`).catch(() => {});
    fetch(`/api/non-executive/summary?${qs}`).catch(() => {});
    fetch(`/api/lab/dashboard?${qs}`).catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <GlowBackground />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<MHCDashboard />} />
          <Route path="patient-drilldown" element={<PatientDrilldown />} />
          <Route path="patient-drilldown-n" element={<PatientDrilldownN />} />
          <Route path="patient-drilldown-e" element={<PatientDrilldownE />} />
          <Route path="vip-patient-drilldown" element={<VIPPatientDrilldown />} />
          <Route path="executive-dashboard" element={<Navigate to="/" replace />} />
          <Route path="non-executive-dashboard" element={<Navigate to="/" replace />} />
          <Route path="lab-dashboard" element={<LabDashboard />} />
          <Route path="lab-dashboard-n" element={<LabDashboardN />} />
          <Route path="lab-dashboard-e" element={<LabDashboardE />} />
          <Route path="consultation" element={<Navigate to="/" replace />} />
          <Route path="test-drilldown" element={<TestDrilldown />} />
          <Route path="test-drilldown-n" element={<TestDrilldownN />} />
          <Route path="test-drilldown-e" element={<TestDrilldownE />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
