import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import DateFilter from '../components/DateFilter';
import DashboardSwitcher from '../components/DashboardSwitcher';
import FacilityFilter from '../components/FacilityFilter';
import LoadingSpinner from '../components/LoadingSpinner';
import { useSharedFacility } from '../hooks/useSharedFacility';
import { useSharedDateRange } from '../hooks/useSharedDateRange';
import { getLocalIsoDate } from '../lib/utils';

const PATIENT_GRID_STYLE: React.CSSProperties = {
  gridTemplateColumns: 'minmax(170px, 1fr) minmax(280px, 1.6fr) minmax(360px, 2fr) 110px 110px',
  columnGap: '16px',
  minWidth: '1040px',
};

type ResultStatus = 'Verified' | 'Not Verified' | 'Not Acknowledged';
interface TestRow {
  testName: string; serviceType: string; resultStatus: ResultStatus;
  tat: string; sampleDispatch: string; sampleAck: string;
  reportSaved: string; resultAuth: string;
}
interface Patient {
  billNo?: string; uhid: string; name: string; gender: string; age: string | number;
  packageName: string; billingDate: string; tat: string; tatColor?: string;
  lab: string; radiology: string; consultation: string;
  tests?: TestRow[];
}
type FilterTab = 'all' | 'active' | 'done';
type PatientSectionKey = 'laboratory' | 'radiology' | 'consultation' | 'other';

interface PatientSection {
  key: PatientSectionKey;
  title: string;
  tests: TestRow[];
}

function parseRatio(val: string | number): [number, number] {
  const [a, b] = String(val ?? '').split('/');
  const d = parseInt(a, 10); const t = parseInt(b, 10);
  return [isNaN(d) ? 0 : d, isNaN(t) ? 0 : t];
}

function billedShort(raw: string): string {
  const clean = (raw ?? '').replace(/\n/g, ' ').trim();
  const parts = clean.split(' ');
  if (parts.length < 2) return clean;
  const [, month, day] = parts[0].split('-');
  if (!month || !day) return clean;
  const time = parts[parts.length - 1].slice(0, 5);
  return `${day}-${month} ${time}`;
}

function testStatusPriority(status: ResultStatus) {
  if (status === 'Verified') return 0;
  if (status === 'Not Verified') return 1;
  return 2;
}

function sectionKeyForService(serviceType: string): PatientSectionKey {
  const normalized = serviceType.trim();

  if (normalized === 'Laboratory Services') return 'laboratory';
  if (
    normalized === 'Radiology Services'
    || normalized === 'Cardiology Diagnostics'
    || normalized === 'Pulmonology Diagnostics'
    || normalized === 'Pulmonology Diagnostic'
  ) {
    return 'radiology';
  }
  if (normalized === 'OP Consultations') return 'consultation';
  return 'other';
}

function sortTests(items: TestRow[]) {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => testStatusPriority(a.item.resultStatus) - testStatusPriority(b.item.resultStatus) || a.index - b.index)
    .map(({ item }) => item);
}

function patientBillKey(patient: Pick<Patient, 'billNo' | 'uhid' | 'packageName' | 'billingDate'>) {
  const billNo = String(patient.billNo ?? '').trim();
  if (billNo) return billNo;
  return `${patient.uhid}::${patient.packageName}::${patient.billingDate}`;
}

function buildPatientSections(tests: TestRow[]): PatientSection[] {
  const groups: Record<PatientSectionKey, TestRow[]> = {
    laboratory: [],
    radiology: [],
    consultation: [],
    other: [],
  };

  for (const test of tests) {
    groups[sectionKeyForService(test.serviceType)].push(test);
  }

  return [
    { key: 'laboratory', title: 'Laboratory', tests: sortTests(groups.laboratory) },
    { key: 'radiology', title: 'Radiology', tests: sortTests(groups.radiology) },
    { key: 'consultation', title: 'Consultation', tests: sortTests(groups.consultation) },
    ...(groups.other.length > 0 ? [{ key: 'other' as PatientSectionKey, title: 'Other', tests: sortTests(groups.other) }] : []),
  ];
}

function sectionCompleteCount(tests: TestRow[]) {
  return tests.filter((test) => test.resultStatus === 'Verified').length;
}

function IconRadiology() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v3" />
      <path d="M20 12h-3" />
      <path d="M12 20v-3" />
      <path d="M4 12h3" />
    </svg>
  );
}

function IconXMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function SectionChip({ test }: { test: TestRow }) {
  const isDone = test.resultStatus === 'Verified';

  return (
    <div
      className={`pj2-modal-chip${isDone ? ' pj2-modal-chip--done' : ' pj2-modal-chip--pending'}`}
      title={test.testName}
    >
      <span className={`pj2-modal-chip-icon${isDone ? ' pj2-modal-chip-icon--done' : ' pj2-modal-chip-icon--pending'}`}>
        {isDone ? <IconCheckCircle /> : null}
      </span>
      <span className="pj2-modal-chip-text">{test.testName}</span>
    </div>
  );
}

function PatientDetailModal({ patient, onClose }: { patient: Patient; onClose: () => void }) {
  const [labDone, labTotal] = parseRatio(patient.lab);
  const [radDone, radTotal] = parseRatio(patient.radiology);
  const [consDone, consTotal] = parseRatio(patient.consultation);
  const sections = buildPatientSections(patient.tests ?? []);
  const billed = billedShort(patient.billingDate);
  const genderAge = `${String(patient.gender).charAt(0).toUpperCase()} ${patient.age}`;

  const hasTests = sections.some((section) => section.tests.length > 0);

  return (
    <div className="pj2-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="pj2-modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={`Patient details for ${patient.name}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pj2-modal-header">
          <div className="pj2-modal-header-main">
            <div className="pj2-modal-header-copy">
              <div className="pj2-modal-kicker">Patient Journey</div>
              <h2 className="pj2-modal-title">{patient.name}</h2>
              <div className="pj2-modal-subtitle">
                {patient.uhid} · {genderAge} · {patient.packageName}
              </div>
            </div>
            <div className="pj2-modal-summary">
              <span>LAB {labDone}/{labTotal}</span>
              <span>RAD {radDone}/{radTotal}</span>
              <span>CONSULT {consDone}/{consTotal}</span>
              <span>BILLED {billed}</span>
            </div>
          </div>
          <button type="button" className="pj2-modal-close" onClick={onClose} aria-label="Close patient details">
            <IconXMark />
          </button>
        </div>

        <div className="pj2-modal-grid">
          <section className="pj2-modal-section pj2-modal-section--laboratory">
            <div className="pj2-modal-section-head">
              <div className="pj2-modal-section-label">
                <span className="pj2-modal-section-icon pj2-modal-section-icon--lab"><IconFlask /></span>
                <span>Laboratory</span>
              </div>
              <div className="pj2-modal-section-count">
                {sectionCompleteCount(sections[0]?.tests ?? [])} of {(sections[0]?.tests ?? []).length} complete
              </div>
            </div>
            <div className="pj2-modal-chip-grid">
              {(sections[0]?.tests ?? []).map((test) => <SectionChip key={`${test.testName}-${test.serviceType}`} test={test} />)}
            </div>
          </section>

          <section className="pj2-modal-section pj2-modal-section--radiology">
            <div className="pj2-modal-section-head">
              <div className="pj2-modal-section-label">
                <span className="pj2-modal-section-icon pj2-modal-section-icon--rad"><IconRadiology /></span>
                <span>Radiology</span>
              </div>
              <div className="pj2-modal-section-count">
                {sectionCompleteCount(sections[1]?.tests ?? [])} of {(sections[1]?.tests ?? []).length} complete
              </div>
            </div>
            <div className="pj2-modal-chip-grid">
              {(sections[1]?.tests ?? []).map((test) => <SectionChip key={`${test.testName}-${test.serviceType}`} test={test} />)}
            </div>
          </section>

          <section className="pj2-modal-section pj2-modal-section--consultation">
            <div className="pj2-modal-section-head">
              <div className="pj2-modal-section-label">
                <span className="pj2-modal-section-icon pj2-modal-section-icon--consult"><IconConsult /></span>
                <span>Consultation</span>
              </div>
              <div className="pj2-modal-section-count">
                {sectionCompleteCount(sections[2]?.tests ?? [])} of {(sections[2]?.tests ?? []).length} complete
              </div>
            </div>
            <div className="pj2-modal-chip-grid">
              {(sections[2]?.tests ?? []).map((test) => <SectionChip key={`${test.testName}-${test.serviceType}`} test={test} />)}
            </div>
          </section>

          {sections.find((section) => section.key === 'other') && (
            <section className="pj2-modal-section pj2-modal-section--other">
              <div className="pj2-modal-section-head">
                <div className="pj2-modal-section-label">
                  <span className="pj2-modal-section-icon pj2-modal-section-icon--other"><IconTrendUp /></span>
                  <span>Other</span>
                </div>
                <div className="pj2-modal-section-count">
                  {sectionCompleteCount(sections.find((section) => section.key === 'other')?.tests ?? [])} of {(sections.find((section) => section.key === 'other')?.tests ?? []).length} complete
                </div>
              </div>
              <div className="pj2-modal-chip-grid">
                {(sections.find((section) => section.key === 'other')?.tests ?? []).map((test) => <SectionChip key={`${test.testName}-${test.serviceType}`} test={test} />)}
              </div>
            </section>
          )}
        </div>

        {!hasTests && (
          <div className="pj2-modal-empty">No test details available for this patient.</div>
        )}
      </div>
    </div>
  );
}

function getPatientStatus(patient: Patient): 'done' | 'active' {
  const [labDone, labTotal] = parseRatio(patient.lab);
  const [consDone, consTotal] = parseRatio(patient.consultation);
  const totalDone = labDone + consDone;
  const totalItems = labTotal + consTotal;
  return totalItems > 0 && totalDone === totalItems ? 'done' : 'active';
}

/* ── SVG Icons ── */
function IconPerson() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 12c2.67 0 8 1.34 8 4v2H4v-2c0-2.66 5.33-4 8-4zm0-2a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
    </svg>
  );
}
function IconClock() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
    </svg>
  );
}
function IconCheckCircle() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
    </svg>
  );
}
function IconTrendUp() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>
    </svg>
  );
}
function IconFlask() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 3h6"/><path d="M9 3v7l-6 11a2 2 0 0 0 1.8 2.8h14.4A2 2 0 0 0 21 21L15 10V3"/>
    </svg>
  );
}
function IconConsult() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  );
}
function IconChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  );
}
function IconSort() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginLeft: 3, opacity: 0.45 }}>
      <path d="M7 15l5 5 5-5"/><path d="M7 9l5-5 5 5"/>
    </svg>
  );
}

/* ── PatientRow ── */
function PatientRow({ patient, onOpen }: { patient: Patient; onOpen: (patient: Patient) => void }) {
  const [labDone, labTotal] = parseRatio(patient.lab);
  const [consDone, consTotal] = parseRatio(patient.consultation);
  const totalDone = labDone + consDone;
  const totalItems = labTotal + consTotal;
  const pct = totalItems > 0 ? Math.round(totalDone / totalItems * 100) : 0;
  const isCompleted = totalItems > 0 && totalDone === totalItems;
  const genderAge = `${String(patient.gender).charAt(0).toUpperCase()} ${patient.age}`;
  const tatIsHigh = patient.tatColor === 'red';
  let tatVariant: 'green' | 'warning';
  if (isCompleted && !tatIsHigh) tatVariant = 'green';
  else tatVariant = 'warning';
  const billed = billedShort(patient.billingDate);
  const openRow = () => onOpen(patient);
  const handleRowKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openRow();
    }
  };

  return (
    <div className="pj2-row">
      <div
        className="pj2-row-main pj2-row-main--clickable"
        style={PATIENT_GRID_STYLE}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-label={`Open patient details for ${patient.name}`}
        onClick={openRow}
        onKeyDown={handleRowKeyDown}
      >
        <div className="pj2-col-patient">
          <span className="pj2-patient-name">{patient.name}</span>
          <span className="pj2-patient-meta">{patient.uhid} · {genderAge}</span>
        </div>
        <div className="pj2-col-package">
          <span className="pj2-pkg-name" title={patient.packageName}>{patient.packageName}</span>
          <span className="pj2-pkg-billed">Billed {billed}</span>
        </div>
        <div className="pj2-col-progress">
          <div className="pj2-progress-top">
            <div className="pj2-progress-track">
              <div className="pj2-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="pj2-progress-pct">{pct}%</span>
          </div>
          <div className="pj2-progress-counts">
            <span className="pj2-progress-count">LAB {patient.lab}</span>
            <span className="pj2-progress-count">RAD {patient.radiology}</span>
            <span className="pj2-progress-count">CONSULT {patient.consultation}</span>
          </div>
        </div>
        <div className="pj2-col-tat">
          <div className={`pj2-tat pj2-tat--${tatVariant}`}>
            <span>{patient.tat}</span>
          </div>
        </div>
        <div className="pj2-col-status">
          <div className={`pj2-status pj2-status--${isCompleted ? 'done' : 'active'}`}>
            <span className="pj2-status-dot" />
            {isCompleted ? 'DONE' : 'IN PROGRESS'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PatientDrilldown() {
  const { startDate, endDate, setStartDate, setEndDate } = useSharedDateRange();
  const { facilityId, setFacilityId } = useSharedFacility();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const loadRequestIdRef = useRef(0);
  const initialLoadDoneRef = useRef(false);
  const openPatientModal = useCallback((patient: Patient) => setSelectedPatient(patient), []);
  const closePatientModal = useCallback(() => setSelectedPatient(null), []);

  const fetchData = useCallback(() => {
    const requestId = ++loadRequestIdRef.current;
    const qs = new URLSearchParams({ startDate, endDate, loc: facilityId }).toString();
    if (!initialLoadDoneRef.current) setLoading(true);

    const applyResults = (patientList: any[], testList: any[]) => {
      if (requestId !== loadRequestIdRef.current) return;
      const testMap: Record<string, TestRow[]> = {};
      for (const entry of (testList as any[])) {
        const key = patientBillKey(entry);
        if (!testMap[key]) testMap[key] = [];
        testMap[key].push(...(entry.tests ?? []));
      }
      setPatients((patientList as any[]).map(p => ({
        ...p,
        tatColor: p.tat && p.tat > '03:00' ? 'red' : 'green',
        tests: testMap[patientBillKey(p)] ?? [],
      })));
    };

    Promise.all([
      fetch(`/api/patients/drilldown?${qs}`).then(r => r.json()).catch(() => []),
      fetch(`/api/tests/drilldown?${qs}`).then(r => r.json()).catch(() => []),
    ]).then(([patientList, testList]) => {
      // If today has no data yet, automatically fall back to yesterday
      if (
        Array.isArray(patientList) && patientList.length === 0
        && !initialLoadDoneRef.current
        && startDate === endDate
        && startDate === getLocalIsoDate()
      ) {
        const yesterday = getLocalIsoDate(new Date(Date.now() - 86400000));
        const yqs = new URLSearchParams({ startDate: yesterday, endDate: yesterday, loc: facilityId }).toString();
        return Promise.all([
          fetch(`/api/patients/drilldown?${yqs}`).then(r => r.json()).catch(() => []),
          fetch(`/api/tests/drilldown?${yqs}`).then(r => r.json()).catch(() => []),
        ]).then(([yPatients, yTests]) => {
          if (requestId !== loadRequestIdRef.current) return;
          if (Array.isArray(yPatients) && yPatients.length > 0) {
            setStartDate(yesterday);
            setEndDate(yesterday);
          }
          applyResults(yPatients, yTests);
        });
      }
      applyResults(patientList, testList);
    }).finally(() => {
      if (requestId !== loadRequestIdRef.current) return;
      if (!initialLoadDoneRef.current) {
        initialLoadDoneRef.current = true;
        setLoading(false);
      }
    });
  }, [facilityId, startDate, endDate, setStartDate, setEndDate]);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 30000);
    return () => clearInterval(id);
  }, [fetchData]);

  useEffect(() => {
    if (!selectedPatient) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedPatient]);

  useEffect(() => {
    if (!selectedPatient) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedPatient(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPatient]);

  /* Stats from ALL patients */
  const totalPatients = patients.length;
  const donePatients = patients.filter(p => getPatientStatus(p) === 'done').length;
  const activePatients = totalPatients - donePatients;
  const testStats = patients.reduce(
    (acc, p) => {
      const [labDone, labTotal] = parseRatio(p.lab);
      const [consDone, consTotal] = parseRatio(p.consultation);
      return { done: acc.done + labDone + consDone, total: acc.total + labTotal + consTotal };
    },
    { done: 0, total: 0 }
  );
  const testsPct = testStats.total > 0 ? Math.round(testStats.done / testStats.total * 100) : 0;
  const openTestDrilldown = () => navigate('/test-drilldown');

  /* Filter by tab + search */
  const filtered = patients.filter(p => {
    const status = getPatientStatus(p);
    if (tab === 'active' && status !== 'active') return false;
    if (tab === 'done' && status !== 'done') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!p.uhid.toLowerCase().includes(q) && !p.name.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {loading && <LoadingSpinner message="Loading patient drilldown..." fullScreen />}
      <PageHeader
        title={<DashboardSwitcher />}
        leftContent={
          <DateFilter startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} />
        }
        rightContent={
          <FacilityFilter value={facilityId} onChange={setFacilityId} />
        }
      />

      {/* ── Toolbar: tabs · stats · showing ── */}
      <div className="pj2-toolbar">
        <div className="pj2-tabs">
          <button type="button" className={`pj2-tab${tab === 'all' ? ' pj2-tab--active' : ''}`} onClick={() => setTab('all')}>All patients</button>
          <button type="button" className={`pj2-tab${tab === 'active' ? ' pj2-tab--active' : ''}`} onClick={() => setTab('active')}>In progress</button>
          <button type="button" className={`pj2-tab${tab === 'done' ? ' pj2-tab--active' : ''}`} onClick={() => setTab('done')}>Completed</button>
        </div>

        <div className="pj2-stats">
          <button type="button" className={`pj2-stat-btn${tab === 'all' ? ' pj2-stat-btn--active' : ''}`} onClick={() => setTab('all')} aria-pressed={tab === 'all'} title="Show all patients">
            <span className="pj2-stat-icon pj2-stat-icon--blue"><IconPerson /></span>
            <span className="pj2-stat-val">{totalPatients}</span>
            <span className="pj2-stat-label">TOTAL</span>
          </button>
          <div className="pj2-stat-divider" />
          <button type="button" className={`pj2-stat-btn${tab === 'active' ? ' pj2-stat-btn--active' : ''}`} onClick={() => setTab('active')} aria-pressed={tab === 'active'} title="Show patients in progress">
            <span className="pj2-stat-icon pj2-stat-icon--neutral"><IconClock /></span>
            <span className="pj2-stat-val">{activePatients}</span>
            <span className="pj2-stat-label">IN PROGRESS</span>
          </button>
          <div className="pj2-stat-divider" />
          <button type="button" className={`pj2-stat-btn${tab === 'done' ? ' pj2-stat-btn--active' : ''}`} onClick={() => setTab('done')} aria-pressed={tab === 'done'} title="Show completed patients">
            <span className="pj2-stat-icon pj2-stat-icon--neutral"><IconCheckCircle /></span>
            <span className="pj2-stat-val">{donePatients}</span>
            <span className="pj2-stat-label">DONE</span>
          </button>
          <div className="pj2-stat-divider" />
          <button type="button" className="pj2-stat-btn" onClick={openTestDrilldown} title="Open test drilldown">
            <span className="pj2-stat-icon pj2-stat-icon--neutral"><IconTrendUp /></span>
            <span className="pj2-stat-val">{testStats.done}/{testStats.total}</span>
            <span className="pj2-stat-label">TESTS {testsPct}%</span>
          </button>
        </div>

        <div className="pj2-toolbar-right">
          <input
            className="pj2-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search patient…"
          />
          <span className="pj2-showing">Showing {filtered.length} of {totalPatients} patients</span>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="pj2-table-wrap custom-scrollbar">
        <div className="pj2-thead" style={PATIENT_GRID_STYLE}>
          <div className="pj2-th pj2-th--patient">Patient <IconSort /></div>
          <div className="pj2-th pj2-th--package">Package</div>
          <div className="pj2-th pj2-th--progress">Progress <IconSort /></div>
          <div className="pj2-th pj2-th--tat">TAT <IconSort /></div>
          <div className="pj2-th pj2-th--status">STATUS</div>
        </div>
        {filtered.map((p) => <PatientRow key={patientBillKey(p)} patient={p} onOpen={openPatientModal} />)}
      </div>

      {selectedPatient && (
        <PatientDetailModal patient={selectedPatient} onClose={closePatientModal} />
      )}
    </div>
  );
}
