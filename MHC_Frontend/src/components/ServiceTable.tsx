import { motion } from 'motion/react';

interface Props {
  title: string;
  columns: { key: string; header: string }[];
  data: any[];
}

export default function ServiceTable({ title, columns, data }: Props) {
  return (
    <motion.div
      className="glass-card"
      style={{ overflow: 'auto' }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 style={{
        textAlign: 'center',
        padding: '16px 0 0',
        fontSize: '1.1rem',
        fontWeight: 700,
        color: '#155b7e',
        textDecoration: 'underline',
        textUnderlineOffset: 4
      }}>
        {title}
      </h3>
      <table className="data-table" style={{ marginTop: 12 }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: 60, color: '#a0aec0' }}>
                No data available
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={i}>
                {columns.map(col => (
                  <td key={col.key}>{row[col.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </motion.div>
  );
}
