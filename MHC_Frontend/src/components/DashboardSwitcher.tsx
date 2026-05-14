import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

const ITEMS = [
  { label: 'MHC View', to: '/' },
  { label: 'Patient Journey', to: '/patient-drilldown' },
];

export default function DashboardSwitcher() {
  const location = useLocation();
  const navigate = useNavigate();

  const activeIndex = location.pathname === '/' ? 0 : 1;

  return (
    <div className="ds-switcher">
      <motion.span
        className="ds-thumb"
        animate={{ x: activeIndex === 0 ? 0 : '100%' }}
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      />
      {ITEMS.map((item, i) => (
        <button
          key={item.label}
          className={`ds-item${activeIndex === i ? ' ds-item--active' : ''}`}
          onClick={() => navigate(item.to)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
