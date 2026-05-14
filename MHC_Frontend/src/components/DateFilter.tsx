import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  startDate: string;
  endDate: string;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  extraFilters?: ReactNode;
}

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

function parseIso(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function toIso(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function displayDate(value: string) {
  const date = parseIso(value);
  return `${`${date.getDate()}`.padStart(2, '0')}-${`${date.getMonth() + 1}`.padStart(2, '0')}-${date.getFullYear()}`;
}

function sameDate(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function DatePicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const selectedDate = parseIso(value);
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  }, [value]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const days = useMemo(() => {
    const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const gridStart = new Date(firstDay);
    gridStart.setDate(firstDay.getDate() - firstDay.getDay());

    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(gridStart);
      day.setDate(gridStart.getDate() + index);
      return day;
    });
  }, [viewDate]);

  const moveMonth = (offset: number) => {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  return (
    <div className="filter-group mhc-date-filter" ref={ref}>
      <label>{label}</label>
      <button
        type="button"
        className="mhc-date-trigger"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{displayDate(value)}</span>
        <CalendarDays size={14} strokeWidth={2.4} />
      </button>
      {open && (
        <div className="mhc-date-menu">
          <div className="mhc-date-menu-head">
            <button type="button" aria-label="Previous month" onClick={() => moveMonth(-1)}>
              <ChevronLeft size={15} strokeWidth={2.5} />
            </button>
            <strong>{monthLabel.format(viewDate)}</strong>
            <button type="button" aria-label="Next month" onClick={() => moveMonth(1)}>
              <ChevronRight size={15} strokeWidth={2.5} />
            </button>
          </div>
          <div className="mhc-date-grid mhc-date-weekdays">
            {weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}
          </div>
          <div className="mhc-date-grid">
            {days.map((day) => {
              const active = sameDate(day, selectedDate);
              const outside = day.getMonth() !== viewDate.getMonth();
              const today = sameDate(day, new Date());

              return (
                <button
                  key={toIso(day)}
                  type="button"
                  className={`${active ? 'active' : ''}${outside ? ' outside' : ''}${today ? ' today' : ''}`}
                  onClick={() => {
                    onChange(toIso(day));
                    setOpen(false);
                  }}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DateFilter({ startDate, endDate, onStartChange, onEndChange, extraFilters }: Props) {
  return (
    <>
      {extraFilters}
      <DatePicker label="Start Date" value={startDate} onChange={onStartChange} />
      <DatePicker label="End Date" value={endDate} onChange={onEndChange} />
    </>
  );
}
