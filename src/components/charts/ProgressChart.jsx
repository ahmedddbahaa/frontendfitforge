import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-xl text-sm">
        <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name}: {p.value} {p.unit || ''}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function WeightChart({ data }) {
  const { isDark } = useTheme();
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const textColor = isDark ? '#64748b' : '#94a3b8';

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: textColor }} />
        <YAxis tick={{ fontSize: 11, fill: textColor }} domain={['auto', 'auto']} />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="weight"
          stroke="#f97316"
          strokeWidth={2.5}
          fill="url(#weightGrad)"
          name="Weight"
          unit="kg"
          dot={{ fill: '#f97316', r: 3 }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function WorkoutFrequencyChart({ data }) {
  const { isDark } = useTheme();
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const textColor = isDark ? '#64748b' : '#94a3b8';

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis dataKey="week" tick={{ fontSize: 11, fill: textColor }} />
        <YAxis tick={{ fontSize: 11, fill: textColor }} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="workouts" fill="#f97316" radius={[6, 6, 0, 0]} name="Workouts" />
        <Bar dataKey="calories" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Calories" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function BodyStatsChart({ data }) {
  const { isDark } = useTheme();
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const textColor = isDark ? '#64748b' : '#94a3b8';

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: textColor }} />
        <YAxis tick={{ fontSize: 11, fill: textColor }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Line type="monotone" dataKey="bodyFat" stroke="#ef4444" strokeWidth={2} dot={false} name="Body Fat %" />
        <Line type="monotone" dataKey="muscleMass" stroke="#22c55e" strokeWidth={2} dot={false} name="Muscle Mass kg" />
      </LineChart>
    </ResponsiveContainer>
  );
}
