import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

interface Props {
  title: ReactNode;
  backTo?: string;
  leftContent?: ReactNode;
  children?: ReactNode;
  rightContent?: ReactNode;
  vip?: boolean;
}

export default function PageHeader({ title, backTo, leftContent, children, rightContent, vip }: Props) {
  return (
    <motion.div
      className={`page-header${vip ? ' vip' : ''}`}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', padding: '6px 14px', minHeight: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: '1 1 auto' }}>
          {backTo && (
            <Link to={backTo} className="back-btn" title="Go back">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </Link>
          )}
          {leftContent}
        </div>
        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
          <h1 style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.3px', whiteSpace: 'nowrap', margin: 0 }}>{title}</h1>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap', rowGap: 8, minWidth: 0, flex: '1 1 auto' }}>
          {rightContent}
        </div>
      </div>
      {children && <div className="filter-bar">{children}</div>}
    </motion.div>
  );
}
