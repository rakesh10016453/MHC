import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

type FilterOption = {
  value: string;
  label: string;
};

interface Props {
  values: string[];
  options: FilterOption[];
  onChange: (values: string[]) => void;
  ariaLabel: string;
}

export default function ServiceFilterDropdown({ values, options, onChange, ariaLabel }: Props) {
  const [open, setOpen] = useState(false);
  const [draftValues, setDraftValues] = useState(values);
  const ref = useRef<HTMLDivElement | null>(null);
  const selected = new Set(draftValues);
  const allValues = options.map((option) => option.value);
  const allSelected = options.length > 0 && draftValues.length === options.length;
  const committedAllSelected = options.length > 0 && values.length === options.length;
  const label = values.length === 0
    ? 'No Services'
    : committedAllSelected
    ? 'All Services'
    : `${values.length} ${values.length === 1 ? 'Service' : 'Services'}`;

  function openMenu() {
    setDraftValues(values);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    setDraftValues(values);
  }

  useEffect(() => {
    function closeOnOutside(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        closeMenu();
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeMenu();
      }
    }

    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [values]);

  function toggleAll() {
    setDraftValues(allSelected ? [] : allValues);
  }

  function toggle(value: string) {
    const next = new Set(draftValues);

    if (next.has(value)) {
      next.delete(value);
    } else {
      next.add(value);
    }

    setDraftValues(options.filter((option) => next.has(option.value)).map((option) => option.value));
  }

  function applySelection() {
    onChange(draftValues);
    setOpen(false);
  }

  function clearSelection() {
    setDraftValues([]);
    onChange([]);
    setOpen(false);
  }

  return (
    <div className="filter-dropdown package-filter" ref={ref}>
      <button
        type="button"
        className="filter-dropdown-trigger"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => (open ? closeMenu() : openMenu())}
      >
        <span>{label}</span>
        <ChevronDown size={14} strokeWidth={2.4} />
      </button>
      {open && (
        <div className="filter-dropdown-menu package-filter-menu" role="listbox" aria-multiselectable="true">
          <div className="filter-dropdown-options-container">
            <button
              type="button"
              className={`filter-dropdown-option${allSelected ? ' active' : ''}`}
              onClick={toggleAll}
              role="option"
              aria-selected={allSelected}
              title="Select all services"
            >
              <span className="filter-option-checkbox" aria-hidden="true">
                {allSelected && <Check size={12} strokeWidth={3} />}
              </span>
              <span>(All)</span>
            </button>
            {options.map((option) => {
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
            })}
          </div>
          <div className="filter-dropdown-actions" aria-label="Service filter actions">
            <button type="button" className="filter-dropdown-action filter-dropdown-action-clear" onClick={clearSelection}>
              Clear
            </button>
            <button type="button" className="filter-dropdown-action filter-dropdown-action-apply" onClick={applySelection}>
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}