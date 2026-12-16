import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SLOT_LABELS, formatDisplayDate } from '../constants/slots';

export default function MonthlyChart({ readings }) {
  if (!readings || readings.length === 0) {
    return (
      <div className="chart-section">
        <h3>Month-to-Date Trend</h3>
        <p className="muted-text">No readings to plot for this month yet.</p>
      </div>
    );
  }

  const chartData = readings.map((item) => ({
    label: item.date.slice(5),
    fullDate: formatDisplayDate(item.date),
    slotLabel: SLOT_LABELS[item.slot] || item.slot,
    value: item.value,
  }));

  return (
    <div className="chart-section">
      <h3>Month-to-Date Trend</h3>
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis domain={[40, 'auto']} tick={{ fontSize: 12 }} unit=" mg/dl" width={72} />
            <Tooltip
              formatter={(val) => [`${val} mg/dl`, 'Glucose']}
              labelFormatter={(_, payload) => {
                if (!payload || payload.length === 0) return '';
                const row = payload[0].payload;
                return `${row.fullDate} (${row.slotLabel})`;
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#0f766e"
              strokeWidth={2.25}
              dot={{ r: 4, fill: '#0f766e' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
