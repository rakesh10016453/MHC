import { useEffect, useState } from 'react';

export type FacilityId = '7' | '9';

const STORAGE_KEY = 'mhc.sharedFacility';
const DEFAULT_FACILITY: FacilityId = '7';

function isFacilityId(value: unknown): value is FacilityId {
  return value === '7' || value === '9';
}

function readStoredFacility(): FacilityId {
  if (typeof window === 'undefined') {
    return DEFAULT_FACILITY;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isFacilityId(raw) ? raw : DEFAULT_FACILITY;
  } catch {
    return DEFAULT_FACILITY;
  }
}

export function useSharedFacility() {
  const [facilityId, setFacilityIdState] = useState<FacilityId>(() => readStoredFacility());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, facilityId);
    } catch {
      // Ignore storage errors and fall back to in-memory state.
    }
  }, [facilityId]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !isFacilityId(event.newValue)) {
        return;
      }

      setFacilityIdState(event.newValue);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return {
    facilityId,
    setFacilityId: (value: FacilityId) => setFacilityIdState(value),
  };
}