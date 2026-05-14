import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from 'recharts';

interface DataPoint {
  date: string;
  count: number;
}

interface Props {
  data: DataPoint[];
  title?: string;
  color?: string;
  height?: number;
  period?: 'day' | 'month' | 'year';
  packageNames?: string[];
  packages?: string[];
  onPeriodChange?: (value: 'day' | 'month' | 'year') => void;
  onPackageChange?: (value: string[]) => void;
}

type FilterOption = {
  value: string;
  label: string;
};

type AxisTickProps = {
  x?: number;
  y?: number;
  payload?: {
    value: string;
  };
};

function MonthBucketTick({ x = 0, y = 0, payload }: AxisTickProps) {
  const [month, week] = (payload?.value || '').split(' ');
  const showMonth = week === 'W1';

  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={8} textAnchor="middle" fill="#155b7e" fontSize={7.5} fontWeight={800}>
        {week}
      </text>
      {showMonth && (
        <text x={0} y={20} textAnchor="middle" fill="#64748B" fontSize={7} fontWeight={800}>
          {month}
        </text>
      )}
    </g>
  );
}

function FilterDropdown({
  value,
  options,
  onChange,
  className = '',
  ariaLabel,
}: {
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  className?: string;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const selected = options.find((option) => option.value === value) || options[0];

  useEffect(() => {
    function closeOnOutside(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return (
    <div className={`filter-dropdown ${className}`} ref={ref}>
      <button
        type="button"
        className="filter-dropdown-trigger"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selected?.label}</span>
        <ChevronDown size={14} strokeWidth={2.4} />
      </button>
      {open && (
        <div className="filter-dropdown-menu" role="listbox">
          {options.map((option) => {
            const active = option.value === value;
            return (
              <button
                type="button"
                key={option.value}
                className={`filter-dropdown-option${active ? ' active' : ''}`}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                role="option"
                aria-selected={active}
                title={option.label}
              >
                <span>{option.label}</span>
                {active && <Check size={14} strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MultiSelectDropdown({
  values,
  options,
  onChange,
  ariaLabel,
}: {
  values: string[];
  options: FilterOption[];
  onChange: (values: string[]) => void;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement | null>(null);
  const allValues = options.map((option) => option.value);
  const effectiveValues = values.length === 0 && options.length > 0 ? allValues : values;
  const allSelected = options.length > 0 && effectiveValues.length === options.length;
  const selected = new Set(effectiveValues);
  const filteredOptions = options.filter((option) => option.label.toLowerCase().includes(search.trim().toLowerCase()));
  const label = options.length === 0
    ? 'Packages'
    : allSelected
      ? 'ALL Packages'
      : `${effectiveValues.length} ${effectiveValues.length === 1 ? 'Package' : 'Packages'}`;

  useEffect(() => {
    function closeOnOutside(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  function toggle(value: string) {
    if (value === 'all') {
      onChange(allValues);
      return;
    }

    const next = new Set(effectiveValues);
    if (next.has(value)) {
      next.delete(value);
    } else {
      next.add(value);
    }

    const nextValues = Array.from(next);
    onChange(nextValues.length === 0 ? allValues : nextValues);
  }

  return (
    <div className="filter-dropdown package-filter" ref={ref}>
      <button
        type="button"
        className="filter-dropdown-trigger"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{label}</span>
        <ChevronDown size={14} strokeWidth={2.4} />
      </button>
      {open && (
        <div className="filter-dropdown-menu package-filter-menu" role="listbox" aria-multiselectable="true">
          <div className="filter-dropdown-search">
            <Search size={13} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search packages"
              autoFocus
            />
          </div>
          <button
            type="button"
            className={`filter-dropdown-option${allSelected ? ' active' : ''}`}
            onClick={() => toggle('all')}
            role="option"
            aria-selected={allSelected}
          >
            <span className="filter-option-checkbox" aria-hidden="true">
              {allSelected && <Check size={12} strokeWidth={3} />}
            </span>
            <span>Select All</span>
          </button>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => {
              const active = selected.has(option.value);
              return (
                <button
                  type="button"
                  key={option.value}
                  className={`filter-dropdown-option${active ? ' active' : ''}`}
                  onClick={() => toggle(option.value)}
                  role="option"
                  aria-selected={active}
                  title={option.label}
                >
                  <span className="filter-option-checkbox" aria-hidden="true">
                    {active && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span>{option.label}</span>
                </button>
              );
            })
          ) : (
            <div className="filter-dropdown-empty">No packages found</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DayWiseChart({
  data,
  title = 'Day Wise Package Count',
  color = '#155b7e',
  height = 160,
  period = 'day',
  packageNames = [],
  packages = [],
  onPeriodChange,
  onPackageChange,
}: Props) {
  const periodOptions: FilterOption[] = [
    { value: 'day', label: 'Day' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
  ];
  const packageOptions: FilterOption[] = packages.map((name) => ({ value: name, label: name }));
  const chartRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = chartRef.current;
    const overlay = overlayRef.current;
    if (!container) {
      return;
    }

    let pollId: number | undefined;

    const updateLabels = () => {
      if (!overlay) {
        return;
      }

      const svg = container.querySelector('svg');
      if (!svg) {
        overlay.replaceChildren();
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const svgRect = svg.getBoundingClientRect();
      const circles = Array.from(container.querySelectorAll('.recharts-area-dots circle'));
      const fragment = document.createDocumentFragment();

      circles.forEach((circle, index) => {
        const cx = Number(circle.getAttribute('cx') ?? '0');
        const cy = Number(circle.getAttribute('cy') ?? '0');
        const value = Number(data[index]?.count ?? 0);

        if (!Number.isFinite(cx) || !Number.isFinite(cy)) {
          return;
        }

        const label = document.createElement('div');
        label.className = 'daywise-count-label';
        label.textContent = value.toLocaleString();
        label.style.position = 'absolute';
        label.style.left = `${svgRect.left - containerRect.left + cx}px`;
        label.style.top = `${svgRect.top - containerRect.top + cy - 12}px`;
        label.style.transform = 'translate(-50%, -100%)';
        fragment.appendChild(label);
      });

      overlay.replaceChildren(fragment);

      if (pollId && circles.length === data.length && data.length > 0) {
        window.clearInterval(pollId);
        pollId = undefined;
      }
    };

    const rafId = window.requestAnimationFrame(updateLabels);
    pollId = window.setInterval(updateLabels, 120);
    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => window.requestAnimationFrame(updateLabels))
      : null;

    resizeObserver?.observe(container);
    window.addEventListener('resize', updateLabels);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (pollId) {
        window.clearInterval(pollId);
      }
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateLabels);
    };
  }, [data, height, period, packageNames, packages]);

  return (
    <motion.div
      className="glass-card daywise-card"
      style={{ padding: 12 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      <div className="daywise-card-head">
        <div className="section-title">{title}</div>
        {(onPeriodChange || onPackageChange) && (
          <div className="daywise-controls">
            {onPeriodChange && (
              <FilterDropdown
                value={period}
                options={periodOptions}
                onChange={(next) => onPeriodChange(next as 'day' | 'month' | 'year')}
                className="period-filter"
                ariaLabel="Select day wise period"
              />
            )}
            {onPackageChange && (
              <MultiSelectDropdown
                values={packageNames}
                options={packageOptions}
                onChange={onPackageChange}
                ariaLabel="Select package"
              />
            )}
          </div>
        )}
      </div>
      <div ref={chartRef} style={{ position: 'relative' }}>
        <ResponsiveContainer width="100%" height={height}>
          <AreaChart data={data} margin={{ top: 30, right: 26, left: 0, bottom: 2 }}>
            <defs>
              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              interval={0}
              minTickGap={0}
              height={period === 'month' ? 34 : 24}
              tick={period === 'month' ? <MonthBucketTick /> : { fontSize: 9, fill: '#718096' }}
              tickMargin={period === 'month' ? 8 : 6}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                background: 'rgba(255,255,255,0.95)',
                border: 'none',
                borderRadius: 8,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                fontSize: '0.8rem'
              }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke={color}
              strokeWidth={2.5}
              fill="url(#colorCount)"
              animationDuration={1200}
              dot={{ fill: color, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: color, stroke: 'white', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
        <div ref={overlayRef} aria-hidden="true" className="daywise-count-overlay" />
      </div>
    </motion.div>
  );
}
