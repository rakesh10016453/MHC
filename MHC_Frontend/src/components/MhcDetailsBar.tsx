import { type Dispatch, type SetStateAction } from 'react';

type ScopeKey = 'all' | 'executive' | 'nonExecutive';

type ScopeOption = {
  key: ScopeKey;
  shortLabel: string;
};

interface Props {
  scopes: ScopeOption[];
  activeScope: ScopeKey;
  rowLimit: number;
  onScopeChange: Dispatch<SetStateAction<ScopeKey>>;
  onRowLimitChange: Dispatch<SetStateAction<number>>;
  title?: string;
  description?: string;
}

export default function MhcDetailsBar({
  scopes,
  activeScope,
  rowLimit,
  onScopeChange,
  onRowLimitChange,
  title = 'MHC Details',
  description = 'Package and test detail for the selected group',
}: Props) {
  return (
    <div className="mhc-detail-toolbar mhc-details-bar" role="toolbar" aria-label="MHC details controls">
      <div className="mhc-details-bar__copy">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="mhc-detail-controls mhc-details-bar__actions">
        <div className="toggle-group">
          {scopes.map((scope) => (
            <button
              key={scope.key}
              type="button"
              className={`toggle-btn ${activeScope === scope.key ? 'active' : ''}`}
              onClick={() => onScopeChange(scope.key)}
            >
              {scope.shortLabel}
            </button>
          ))}
        </div>
        <select value={rowLimit} onChange={(event) => onRowLimitChange(Number(event.target.value))}>
          <option value={10}>Top 10</option>
          <option value={25}>Top 25</option>
          <option value={50}>Top 50</option>
        </select>
      </div>
    </div>
  );
}