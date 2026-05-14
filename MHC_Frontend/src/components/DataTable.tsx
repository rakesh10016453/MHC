import { motion } from 'motion/react';

interface Column {
  key: string;
  header: string;
  render?: (value: any, row: any) => React.ReactNode;
  width?: string;
}

interface Props {
  columns: Column[];
  data: any[];
  onRowClick?: (row: any) => void;
  fullHeight?: boolean;
}

export default function DataTable({ columns, data, onRowClick, fullHeight = false }: Props) {
  const containerStyle = fullHeight
    ? {
        display: 'flex',
        flexDirection: 'column' as const,
        flex: 1,
        height: '100%',
        minHeight: 0,
        width: '100%',
        overflow: 'hidden',
      }
    : {
        overflow: 'auto',
        maxHeight: 600,
        width: '100%',
      };

  return (
    <motion.div
      className="glass-card"
      style={containerStyle}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={fullHeight ? { overflow: 'auto', flex: 1, height: '100%', minHeight: 0 } : undefined}>
        <table className="data-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key} style={{ width: col.width }}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', padding: 40, color: '#a0aec0' }}>
                  No data available
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => onRowClick?.(row)}
                  style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                >
                  {columns.map(col => (
                    <td key={col.key}>
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
