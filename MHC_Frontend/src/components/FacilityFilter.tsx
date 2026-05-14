import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { FacilityId } from '../hooks/useSharedFacility';

const facilities: Array<{ id: FacilityId; name: string }> = [
  { id: '7', name: 'Gachibowli' },
  { id: '9', name: 'Banjara' },
];

interface Props {
  value: FacilityId;
  onChange: (value: FacilityId) => void;
}

export default function FacilityFilter({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = facilities.find((facility) => facility.id === value) || facilities[0];

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  return (
    <div className="mhc-facility-dropdown" ref={ref}>
      <button
        type="button"
        className="mhc-facility-trigger"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selected.name}</span>
        <ChevronDown size={15} strokeWidth={2.5} />
      </button>
      {open && (
        <div className="mhc-facility-menu" role="listbox">
          {facilities.map((facility) => {
            const active = facility.id === value;
            return (
              <button
                key={facility.id}
                type="button"
                className={active ? 'active' : ''}
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(facility.id);
                  setOpen(false);
                }}
              >
                <span>{facility.name}</span>
                {active && <Check size={14} strokeWidth={2.8} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}