import { motion } from 'motion/react';

interface TestItem {
  name: string;
  count: number;
  avgTime: string;
}

interface Props {
  data: TestItem[];
}

const barColors = [
  '#18323C', '#143D53', '#155b7e', '#1F6F90', '#2C809F',
  '#4A8CA7', '#6FA9BB', '#B0CBD5', '#E1EEF2', '#B8CCD5',
  '#155b7e', '#155b7e', '#2A789B'
];

export default function TestList({ data }: Props) {
  if (!data.length) {
    return <div className="empty-state">No test rows returned</div>;
  }

  return (
    <div>
      {data.map((item, i) => (
        <motion.div
          key={item.name}
          className="package-bar"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.04 }}
        >
          <div className="pkg-name">{item.name}</div>
          <div>
            <div
              className="pkg-count-box"
              style={{ background: barColors[i % barColors.length] }}
            >
              {item.count}
            </div>
            <div className="pkg-time">{item.avgTime}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
