import { motion } from 'motion/react';

interface PackageItem {
  name: string;
  count: number;
  avgTime: string;
}

interface Props {
  data: PackageItem[];
  colorScheme?: 'green' | 'blue' | 'teal';
}

const colorMap = {
  green: ['#18323C', '#143D53', '#155b7e', '#2C809F', '#4A8CA7', '#6FA9BB', '#B0CBD5', '#E1EEF2', '#ebf8ff', '#e2e8f0'],
  blue: ['#18323C', '#143D53', '#155b7e', '#2C809F', '#4A8CA7', '#6FA9BB', '#B0CBD5', '#E1EEF2', '#ebf8ff', '#e2e8f0'],
  teal: ['#18323C', '#143D53', '#155b7e', '#2C809F', '#4A8CA7', '#6FA9BB', '#B0CBD5', '#E1EEF2', '#ebf8ff', '#e2e8f0'],
};

export default function PackageList({ data, colorScheme = 'blue' }: Props) {
  const colors = colorMap[colorScheme];

  if (!data.length) {
    return <div className="empty-state">No package rows returned</div>;
  }

  return (
    <div>
      {data.map((item, i) => (
        <motion.div
          key={item.name}
          className="package-bar"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <div className="pkg-name">{item.name}</div>
          <div>
            <div
              className="pkg-count-box"
              style={{ background: colors[i % colors.length] }}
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
