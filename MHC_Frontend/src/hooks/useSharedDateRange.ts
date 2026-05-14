import { useEffect, useState } from 'react';
import { getLocalIsoDate } from '../lib/utils';

const STORAGE_KEY = 'mhc.sharedDateRange';

type SharedDateRange = {
  startDate: string;
  endDate: string;
};

function isValidIsoDate(value: unknown): value is string {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(new Date(`${value}T00:00:00`).getTime());
}

function readStoredRange(): SharedDateRange {
  const today = getLocalIsoDate();
  return { startDate: today, endDate: today };
}

export function useSharedDateRange() {
  const [range, setRange] = useState<SharedDateRange>(() => readStoredRange());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(range));
    } catch {
      // Ignore storage failures; the page still works with in-memory state.
    }
  }, [range]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) {
        return;
      }

      try {
        const parsed = JSON.parse(event.newValue) as Partial<SharedDateRange>;
        setRange((current) => ({
          startDate: isValidIsoDate(parsed.startDate) ? parsed.startDate : current.startDate,
          endDate: isValidIsoDate(parsed.endDate) ? parsed.endDate : current.endDate,
        }));
      } catch {
        // Ignore malformed storage writes from other tabs.
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    const syncToLiveDate = () => {
      const liveDate = getLocalIsoDate();
      setRange((current) => (
        current.startDate === liveDate && current.endDate === liveDate
          ? current
          : { startDate: liveDate, endDate: liveDate }
      ));
    };

    const scheduleNextSync = () => {
      const now = new Date();
      const nextMidnight = new Date(now);
      nextMidnight.setHours(24, 0, 0, 0);

      window.setTimeout(() => {
        syncToLiveDate();
        scheduleNextSync();
      }, Math.max(nextMidnight.getTime() - now.getTime(), 0));
    };

    syncToLiveDate();
    scheduleNextSync();
  }, []);

  return {
    startDate: range.startDate,
    endDate: range.endDate,
    setStartDate: (value: string) => setRange((current) => ({ ...current, startDate: value })),
    setEndDate: (value: string) => setRange((current) => ({ ...current, endDate: value })),
  };
}