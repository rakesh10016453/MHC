import { motion } from 'motion/react';

interface Props {
  label: string;
  value: number | string;
  color?: 'red' | 'blue' | 'green' | 'gold' | 'default';
  delay?: number;
}

export default function StatCard({ label, value, color = 'default', delay = 0 }: Props) {
  return (
    <motion.div
      className={`stat-card ${color}`}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay }}
    >
      <div className="label">{label}</div>
      <div className="value">{typeof value === 'number' ? value.toLocaleString() : value}</div>
    </motion.div>
  );
}
