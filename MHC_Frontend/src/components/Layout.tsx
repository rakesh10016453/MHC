import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';

export default function Layout() {
  const location = useLocation();

  return (
    <div style={{ minHeight: '100vh', overflow: 'hidden', background: '#ffffff', fontFamily: 'inherit', color: '#0F172A' }}>
      <div style={{ height: '100vh', position: 'relative', overflow: 'hidden' }}>
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}
            className="custom-scrollbar"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
