import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar,
  XAxis, YAxis, CartesianGrid
} from 'recharts';

const MACRO_COLORS = {
  protein: '#f97316',
  carbs: '#3b82f6',
  fat: '#a855f7',
};

export function MacroDonut({ protein, carbs, fat, goal }) {
  const data = [
    { name: 'Protein', value: protein, color: MACRO_COLORS.protein },
    { name: 'Carbs', value: carbs, color: MACRO_COLORS.carbs },
    { name: 'Fat', value: fat, color: MACRO_COLORS.fat },
  ];

  const totalCals = (protein * 4) + (carbs * 4) + (fat * 9);

  return (
    <div className="flex items-center gap-6">
      <div className="relative">
        <ResponsiveContainer width={120} height={120}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={38} outerRadius={54}
              dataKey="value" paddingAngle={3}>
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-slate-900 dark:text-white">{totalCals}</span>
          <span className="text-xs text-slate-400">kcal</span>
        </div>
      </div>
      <div className="space-y-2 flex-1">
        {data.map(item => (
          <div key={item.name}>
            <div className="flex justify-between text-xs mb-0.5">
              <span className="text-slate-500">{item.name}</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{item.value}g</span>
            </div>
            <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((item.value / (goal?.[item.name.toLowerCase()] || 150)) * 100, 100)}%`,
                  backgroundColor: item.color
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CalorieBar({ consumed, goal }) {
  const pct = Math.min((consumed / goal) * 100, 100);
  const remaining = Math.max(goal - consumed, 0);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-slate-500">Consumed</span>
        <span className="font-bold text-slate-900 dark:text-white">{consumed} / {goal} kcal</span>
      </div>
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${pct > 90 ? 'bg-red-500' : 'bg-orange-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-slate-400">{remaining} kcal remaining</p>
    </div>
  );
}
