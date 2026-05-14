import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import DateFilter from '../components/DateFilter';
import FacilityFilter from '../components/FacilityFilter';
import DayWiseChart from '../components/DayWiseChart';
import PackageList from '../components/PackageList';
import ServiceFilterDropdown from '../components/ServiceFilterDropdown';
import TestList from '../components/TestList';
import LoadingSpinner from '../components/LoadingSpinner';
import DashboardSwitcher from '../components/DashboardSwitcher';
import { useSharedFacility, type FacilityId } from '../hooks/useSharedFacility';
import { useSharedDateRange } from '../hooks/useSharedDateRange';

type ScopeKey = 'all' | 'executive' | 'nonExecutive';
type DayWisePeriod = 'day' | 'month' | 'year';
type PackageMode = 'all' | 'wellness' | 'profiles';
type ServiceFilterOption = {
  value: string;
  label: string;
};

type Summary = {
  totalPackage: number;
  totalRegistration: number;
  oldRegistration: number;
  newRegistration: number;
  lab: {
    totalTest: number;
    samplesCollected: number;
    samplesACK: number;
    resultVerified: number;
  };
  rad: {
    totalTest: number;
    samplesCollected: number;
    samplesACK: number;
    resultVerified: number;
    verified?: number;
  };
  consultation: {
    arrivalMarking: number;
    formSubmission: number;
  };
  packageStatus: {
    completed: number;
    pending: number;
  };
  oldVsNew: {
    old: number;
    new: number;
  };
};

const scopes: Array<{ key: ScopeKey; label: string; shortLabel: string; endpoint: string; color: string }> = [
  { key: 'all', label: 'All MHC', shortLabel: 'All', endpoint: '/api/dashboard', color: '#155b7e' },
  { key: 'executive', label: 'Executive', shortLabel: 'Exec', endpoint: '/api/executive', color: '#1A688A' },
  { key: 'nonExecutive', label: 'Non-Executive', shortLabel: 'Non-Exec', endpoint: '/api/non-executive', color: '#217593' },
];

const serviceFilterOptions: ServiceFilterOption[] = [
  { value: 'Cardiology Diagnostics', label: 'Cardiology Diagnostics' },
  { value: 'Laboratory Services', label: 'Laboratory Services' },
  { value: 'OP Consultations', label: 'OP Consultation' },
  { value: 'Other', label: 'Other' },
  { value: 'Pulmonology Diagnostics', label: 'Pulmonology Diagnostics' },
  { value: 'Radiology Services', label: 'Radiology Services' },
];

const dayWiseTitleByPeriod: Record<DayWisePeriod, string> = {
  day: 'Day Wise Package Count',
  month: 'Month Wise Package Count',
  year: 'Year Wise Package Count',
};

const emptySummary: Summary = {
  totalPackage: 0,
  totalRegistration: 0,
  oldRegistration: 0,
  newRegistration: 0,
  lab: { totalTest: 0, samplesCollected: 0, samplesACK: 0, resultVerified: 0 },
  rad: { totalTest: 0, samplesCollected: 0, samplesACK: 0, resultVerified: 0 },
  consultation: { arrivalMarking: 0, formSubmission: 0 },
  packageStatus: { completed: 0, pending: 0 },
  oldVsNew: { old: 0, new: 0 },
};

const emptySummaries: Record<ScopeKey, Summary> = {
  all: emptySummary,
  executive: emptySummary,
  nonExecutive: emptySummary,
};

function fmtDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function fmtDayWiseDate(value: string, period: DayWisePeriod) {
  if (period === 'year') return value;
  if (period === 'month') {
    const d = new Date(`${value}-01T00:00:00`);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
  return fmtDate(value);
}

function number(value: number | undefined) {
  return (value || 0).toLocaleString();
}

function buildRequestParams(
  startDate: string,
  endDate: string,
  facilityId: string,
  extraParams?: Record<string, string>,
) {
  const params = new URLSearchParams({ startDate, endDate });

  if (/^\d+$/.test(facilityId)) {
    params.set('loc', facilityId);
  }

  Object.entries(extraParams || {}).forEach(([key, value]) => {
    params.set(key, value);
  });

  return params;
}

function normalizeSummary(value: any): Summary {
  return {
    ...emptySummary,
    ...(value || {}),
    lab: { ...emptySummary.lab, ...(value?.lab || {}) },
    rad: { ...emptySummary.rad, ...(value?.rad || {}) },
    consultation: { ...emptySummary.consultation, ...(value?.consultation || {}) },
    packageStatus: { ...emptySummary.packageStatus, ...(value?.packageStatus || {}) },
    oldVsNew: { ...emptySummary.oldVsNew, ...(value?.oldVsNew || {}) },
  };
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  return response.json();
}

function MiniMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="mhc-mini-metric">
      <span>{label}</span>
      <strong>{number(value)}</strong>
    </div>
  );
}

function SummaryCard({
  scope,
  summary,
  active,
  onSelect,
}: {
  scope: (typeof scopes)[number];
  summary: Summary;
  active: boolean;
  onSelect: () => void;
}) {
  const radVerified = summary.rad.resultVerified ?? summary.rad.verified ?? 0;
  const completed = summary.packageStatus.completed;
  const pending = summary.packageStatus.pending;
  const showConsultation = scope.key === 'all';

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect();
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={active}
      className={`mhc-scope-card${active ? ' active' : ''}`}
      style={{ '--scope-color': scope.color } as CSSProperties}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      aria-label={`View ${scope.label} summary`}
      title={`View ${scope.label} summary`}
    >
      <button
        type="button"
        className={`mhc-scope-view${active ? ' active' : ''}`}
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        aria-pressed={active}
        aria-label={`${active ? 'Viewing' : 'View'} ${scope.label} summary`}
      >
        {active ? 'Viewing' : 'View'}
      </button>
      <div className="mhc-scope-head">
        <div className="mhc-scope-title">
          <span>{scope.label}</span>
          <strong>{number(summary.totalPackage)}</strong>
        </div>
        <div className="mhc-package-pill" aria-label={`Package Status: ${completed} completed, ${pending} pending`}>
          <span>Package Status</span>
          <div className="mhc-package-pill-counts" aria-hidden="true">
            <strong className="mhc-package-pill-count mhc-package-pill-count--completed">{number(completed)}</strong>
            <span className="mhc-package-pill-divider">/</span>
            <strong className="mhc-package-pill-count mhc-package-pill-count--pending">{number(pending)}</strong>
          </div>
        </div>
      </div>

      <div className="mhc-scope-reg">
        <MiniMetric label="Registration" value={summary.totalRegistration} />
        <MiniMetric label="Old" value={summary.oldRegistration} />
        <MiniMetric label="New" value={summary.newRegistration} />
      </div>

      <div className={`mhc-scope-service-grid${showConsultation ? '' : ' mhc-scope-service-grid--compact'}`}>
        <div>
          <span>Laboratory</span>
          <strong>{number(summary.lab.totalTest)}</strong>
          <div className="mhc-service-meta">
            <small><b>Sample Collected</b><em>{number(summary.lab.samplesCollected)}</em></small>
            <small><b>Sample ACK</b><em>{number(summary.lab.samplesACK)}</em></small>
            <small><b>Verified</b><em>{number(summary.lab.resultVerified)}</em></small>
          </div>
        </div>
        <div>
          <span>Radiology</span>
          <strong>{number(summary.rad.totalTest)}</strong>
          <div className="mhc-service-meta">
            <small><b>Sample ACK</b><em>{number(summary.rad.samplesACK)}</em></small>
            <small><b>Verified</b><em>{number(radVerified)}</em></small>
          </div>
        </div>
        {showConsultation && (
          <div>
            <span>Consultation</span>
            <strong>{number(summary.consultation.arrivalMarking)}</strong>
            <div className="mhc-service-meta">
              <small><b>Arrival Marking</b><em>{number(summary.consultation.arrivalMarking)}</em></small>
              <small><b>Forms</b><em>{number(summary.consultation.formSubmission)}</em></small>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PackageCountCard({
  data,
  loading,
  rowLimit,
  onRowLimitChange,
  mode,
  onModeChange,
}: {
  data: Array<{ name: string; count: number; avgTime: string }>;
  loading: boolean;
  rowLimit: number;
  onRowLimitChange: (limit: number) => void;
  mode: PackageMode;
  onModeChange: (mode: PackageMode) => void;
}) {
  const visibleData = mode === 'all'
    ? data
    : data.filter((item) => {
      const name = (item.name || '').toLowerCase();
      return mode === 'wellness' ? name.includes('wellness') : name.includes('profile');
    });
  const groupLabel = mode === 'all'
    ? `${data.length.toLocaleString()} groups`
    : `${visibleData.length.toLocaleString()} of ${data.length.toLocaleString()} groups`;
  const handleMode = (nextMode: PackageMode) => {
    onModeChange(mode === nextMode ? 'all' : nextMode);
  };

  return (
    <section className="glass-card mhc-list-card">
      <div className="mhc-list-head mhc-list-head-with-actions">
        <div className="mhc-list-title">
          <strong>Package Name | Count</strong>
          <span>{groupLabel}</span>
        </div>
        <select
          value={rowLimit}
          onChange={(e) => onRowLimitChange(Number(e.target.value))}
          className="mhc-top-select"
          aria-label="Top N packages"
        >
          <option value={5}>Top 5</option>
          <option value={10}>Top 10</option>
          <option value={25}>Top 25</option>
          <option value={50}>Top 50</option>
        </select>
        <div className="mhc-package-toggle" role="group" aria-label="Package type filter">
          <button
            type="button"
            className={mode === 'wellness' ? 'active' : ''}
            onClick={() => handleMode('wellness')}
          >
            Wellness
          </button>
          <button
            type="button"
            className={mode === 'profiles' ? 'active' : ''}
            onClick={() => handleMode('profiles')}
          >
            Profiles
          </button>
        </div>
      </div>
        <div className="mhc-list-content-scroll">
          {loading ? <LoadingSpinner message="Loading packages..." /> : <PackageList data={visibleData.slice(0, rowLimit)} />}
        </div>
    </section>
  );
}

function TestCountCard({
  data,
  loading,
  rowLimit,
  onRowLimitChange,
  selectedServices,
  onServicesChange,
}: {
  data: Array<{ name: string; count: number; avgTime: string }>;
  loading: boolean;
  rowLimit: number;
  onRowLimitChange: (limit: number) => void;
  selectedServices: string[];
  onServicesChange: (services: string[]) => void;
}) {
  return (
    <section className="glass-card mhc-list-card">
      <div className="mhc-list-head">
        <strong>Test Name | Count</strong>
        <select
          value={rowLimit}
          onChange={(e) => onRowLimitChange(Number(e.target.value))}
          className="mhc-top-select"
          aria-label="Top N tests"
        >
          <option value={5}>Top 5</option>
          <option value={10}>Top 10</option>
          <option value={25}>Top 25</option>
          <option value={50}>Top 50</option>
        </select>
        <ServiceFilterDropdown
          values={selectedServices}
          options={serviceFilterOptions}
          onChange={onServicesChange}
          ariaLabel="Service filter"
        />
      </div>
        <div className="mhc-list-content-scroll">
          {loading ? <LoadingSpinner message="Loading tests..." /> : <TestList data={data.slice(0, rowLimit)} />}
        </div>
    </section>
  );
}

export default function MHCDashboard() {
  const { startDate, endDate, setStartDate, setEndDate } = useSharedDateRange();
  const { facilityId, setFacilityId } = useSharedFacility();
  const [detailScope, setDetailScope] = useState<ScopeKey>('all');
  const [selectedServices, setSelectedServices] = useState<string[]>(() => serviceFilterOptions.map((option) => option.value));
  const [packageRowLimit, setPackageRowLimit] = useState(5);
  const [testRowLimit, setTestRowLimit] = useState(5);
  const [packageMode, setPackageMode] = useState<PackageMode>('all');
  const [dayWisePeriod, setDayWisePeriod] = useState<DayWisePeriod>('day');
  const [dayWisePackagesSelected, setDayWisePackagesSelected] = useState<string[]>([]);

  const [summaries, setSummaries] = useState<Record<ScopeKey, Summary>>(emptySummaries);
  const [packageData, setPackageData] = useState<any[]>([]);
  const [testData, setTestData] = useState<any[]>([]);
  const [dayWiseData, setDayWiseData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [packageLoading, setPackageLoading] = useState(true);
  const [testLoading, setTestLoading] = useState(true);
  const [dayWiseLoading, setDayWiseLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasLoadedSummary, setHasLoadedSummary] = useState(false);
  const hasLoadedSummaryRef = useRef(false);
  const previousDayWisePackagesRef = useRef<string[]>([]);
  const dayWisePackagesRef = useRef<string[]>([]);
  const testRequestIdRef = useRef(0);

  const detailScopeConfig = scopes.find((scope) => scope.key === detailScope) || scopes[0];
  const dayWisePackages = useMemo(
    () => Array.from(new Set(packageData.map((item) => item?.name).filter(Boolean))).sort(),
    [packageData],
  );
  // Keep a ref so fetchDayWiseData can read the latest packages without them being a dep
  dayWisePackagesRef.current = dayWisePackages;

  const fetchSummaryData = useCallback((silent = false) => {
    const baseParams = buildRequestParams(startDate, endDate, facilityId);
    const qs = baseParams.toString();

    if (!silent) {
      setError('');
      // Show shell immediately — don't block on full-screen spinner
      if (!hasLoadedSummaryRef.current) {
        hasLoadedSummaryRef.current = true;
        setHasLoadedSummary(true);
      }
      setLoading(true);
    }

    const summaryRequests = scopes.map((scope) => fetchJson<any>(`${scope.endpoint}/summary?${qs}`));

    Promise.all(summaryRequests)
      .then((summaryResults) => {
        setSummaries({
          all: normalizeSummary(summaryResults[0]),
          executive: normalizeSummary(summaryResults[1]),
          nonExecutive: normalizeSummary(summaryResults[2]),
        });
        hasLoadedSummaryRef.current = true;
        setHasLoadedSummary(true);
      })
      .catch((err) => {
        if (!silent) {
          setError(`Summary request failed: ${err.message}`);
          setSummaries(emptySummaries);
        }
      })
      .finally(() => setLoading(false));
  }, [endDate, facilityId, startDate]);

  const fetchPackageData = useCallback((silent = false) => {
    const baseParams = buildRequestParams(startDate, endDate, facilityId);
    const qs = baseParams.toString();
    const detailEndpoint = (scopes.find((scope) => scope.key === detailScope) || scopes[0]).endpoint;

    if (!silent) {
      setPackageLoading(true);
    }

    fetchJson<any[]>(`${detailEndpoint}/package-count?${qs}`)
      .then((packages) => {
        setPackageData(Array.isArray(packages) ? packages : []);
      })
      .catch((err) => {
        if (!silent) {
          setError(`Detail request failed: ${err.message}`);
          setPackageData([]);
        }
      })
      .finally(() => {
        if (!silent) {
          setPackageLoading(false);
        }
      });
  }, [detailScope, endDate, facilityId, startDate]);

  const fetchTestData = useCallback((silent = false) => {
    const requestId = ++testRequestIdRef.current;

    if (selectedServices.length === 0) {
      setTestData([]);
      if (!silent) {
        setTestLoading(false);
      }
      return;
    }

    const baseParams = buildRequestParams(startDate, endDate, facilityId);
    const testParams = new URLSearchParams(baseParams);
    const allServiceSelected = selectedServices.length === serviceFilterOptions.length;
    if (!allServiceSelected) {
      selectedServices.forEach((serviceName) => testParams.append('service', serviceName));
    }
    const detailEndpoint = (scopes.find((scope) => scope.key === detailScope) || scopes[0]).endpoint;

    if (!silent) {
      setTestLoading(true);
    }

    fetchJson<any[]>(`${detailEndpoint}/test-count?${testParams.toString()}`)
      .then((tests) => {
        if (requestId !== testRequestIdRef.current) {
          return;
        }
        setTestData(Array.isArray(tests) ? tests : []);
      })
      .catch((err) => {
        if (requestId !== testRequestIdRef.current) {
          return;
        }
        if (!silent) {
          setError(`Detail request failed: ${err.message}`);
          setTestData([]);
        }
      })
      .finally(() => {
        if (requestId !== testRequestIdRef.current) {
          return;
        }
        if (!silent) {
          setTestLoading(false);
        }
      });
  }, [detailScope, endDate, facilityId, selectedServices, startDate]);

  const fetchDayWiseData = useCallback((silent = false) => {
    const detailEndpoint = (scopes.find((scope) => scope.key === detailScope) || scopes[0]).endpoint;
    const dayWiseParams = buildRequestParams(startDate, endDate, facilityId, { period: dayWisePeriod });
    // Read packages from ref so this callback doesn't re-create every time packageData changes.
    // Only send packageName filters when the user has explicitly chosen a subset.
    const currentPackages = dayWisePackagesRef.current;
    if (dayWisePackagesSelected.length > 0 && currentPackages.length > 0 && dayWisePackagesSelected.length < currentPackages.length) {
      dayWisePackagesSelected.forEach((name) => dayWiseParams.append('packageName', name));
    }

    if (!silent) {
      setDayWiseLoading(true);
    }

    fetchJson<any[]>(`${detailEndpoint}/daywise-count?${dayWiseParams.toString()}`)
      .then((daywise) => {
        setDayWiseData((Array.isArray(daywise) ? daywise : []).map((x: any) => ({
          date: x.label || (typeof x.date === 'string' && /^\d{4}/.test(x.date) ? fmtDayWiseDate(x.date, dayWisePeriod) : x.date || ''),
          count: x.count,
        })));
      })
      .catch((err) => {
        if (!silent) {
          setError(`Daywise request failed: ${err.message}`);
          setDayWiseData([]);
        }
      })
      .finally(() => {
        if (!silent) {
          setDayWiseLoading(false);
        }
      });
  }, [dayWisePackagesSelected, dayWisePeriod, detailScope, endDate, facilityId, startDate]); // dayWisePackages read via ref — intentionally omitted from deps

  useEffect(() => {
    fetchSummaryData();
    const id = setInterval(() => fetchSummaryData(true), 30000);
    return () => clearInterval(id);
  }, [fetchSummaryData]);

  useEffect(() => {
    fetchPackageData();
    const id = setInterval(() => fetchPackageData(true), 30000);
    return () => clearInterval(id);
  }, [fetchPackageData]);

  useEffect(() => {
    fetchTestData();
    const id = setInterval(() => fetchTestData(true), 30000);
    return () => clearInterval(id);
  }, [fetchTestData]);

  useEffect(() => {
    fetchDayWiseData();
    const id = setInterval(() => fetchDayWiseData(true), 30000);
    return () => clearInterval(id);
  }, [fetchDayWiseData]);

  useEffect(() => {
    if (dayWisePackages.length === 0) {
      previousDayWisePackagesRef.current = [];
      setDayWisePackagesSelected([]);
      return;
    }

    setDayWisePackagesSelected((current) => {
      const previousPackages = previousDayWisePackagesRef.current;
      const hadPreviousPackages = previousPackages.length > 0;
      const wasAllSelected = hadPreviousPackages
        && current.length === previousPackages.length
        && previousPackages.every((name) => current.includes(name));

      previousDayWisePackagesRef.current = dayWisePackages;

      if (!hadPreviousPackages || wasAllSelected) {
        return dayWisePackages;
      }

      const validSelected = current.filter((name) => dayWisePackages.includes(name));
      if (validSelected.length === 0) {
        return dayWisePackages;
      }
      return validSelected.length === current.length ? current : validSelected;
    });
  }, [dayWisePackages]);

  const totalHisRows = useMemo(
    () => scopes.reduce((sum, scope) => sum + summaries[scope.key].totalPackage, 0),
    [summaries],
  );

  if (loading && !hasLoadedSummary) return <LoadingSpinner message="Loading MHC Dashboard..." fullScreen />;

  return (
    <div>
      <header className="page-header mhc-single-header">
        <div className="mhc-header-left">
          <DateFilter startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} />
        </div>
        <DashboardSwitcher />
        <div className="mhc-header-right">
          <FacilityFilter value={facilityId} onChange={setFacilityId} />
        </div>
      </header>

      <div className="page-content mhc-dashboard-shell">
        {error && <div className="data-health error">{error}</div>}
        {!error && !loading && totalHisRows === 0 && (
          <div className="data-health warning">
            HIS billing/package query returned no rows for {startDate} to {endDate}. EMR consultation values may still appear.
          </div>
        )}

        <motion.div className="mhc-scope-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {scopes.map((scope) => (
            <SummaryCard
              key={scope.key}
              scope={scope}
              summary={summaries[scope.key]}
              active={detailScope === scope.key}
              onSelect={() => setDetailScope(scope.key)}
            />
          ))}
        </motion.div>

        <div className="mhc-unified-grid">
          <section className="mhc-detail-card">
            <div className="mhc-detail-grid">
              <PackageCountCard
                data={packageData}
                loading={packageLoading}
                  rowLimit={packageRowLimit}
                  onRowLimitChange={setPackageRowLimit}
                  mode={packageMode}
                  onModeChange={setPackageMode}
                />
               <TestCountCard
                  data={testData}
                  loading={testLoading}
                  rowLimit={testRowLimit}
                  onRowLimitChange={setTestRowLimit}
                selectedServices={selectedServices}
                onServicesChange={setSelectedServices}
              />
            </div>
          </section>

          <div className="mhc-daywise-slot">
            <div style={{ position: 'relative' }}>
              <DayWiseChart
                data={dayWiseData}
                title={`${detailScopeConfig.label} ${dayWiseTitleByPeriod[dayWisePeriod]}`}
                height={230}
                period={dayWisePeriod}
                packageNames={dayWisePackagesSelected}
                packages={dayWisePackages}
                onPeriodChange={setDayWisePeriod}
                onPackageChange={setDayWisePackagesSelected}
              />
              {dayWiseLoading && dayWiseData.length === 0 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 2,
                    borderRadius: 8,
                    background: 'rgba(255, 255, 255, 0.72)',
                    backdropFilter: 'blur(1px)',
                  }}
                  aria-live="polite"
                  aria-busy="true"
                >
                  <LoadingSpinner message="Loading daywise..." />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
