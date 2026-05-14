import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  oldCount: number;
  newCount: number;
  title?: string;
  height?: number;
  compact?: boolean;
}

export default function OldVsNewChart({ oldCount, newCount, title = 'Old VS New Patient', height = 150, compact = false }: Props) {
  const data = [
    { name: 'Old Reg', value: oldCount, color: '#4A8CA7' },
    { name: 'New Reg', value: newCount, color: '#155b7e' },
  ];

  return (
    <motion.div
      className="glass-card"
      style={{ padding: compact ? 8 : 12 }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className="section-title">{title}</div>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} barCategoryGap="30%">
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#718096' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              background: 'rgba(255,255,255,0.95)',
              border: 'none',
              borderRadius: 8,
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              fontSize: '0.8rem'
            }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} animationDuration={800} animationBegin={300}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
