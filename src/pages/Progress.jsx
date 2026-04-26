import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, TrendingDown, TrendingUp, Scale, Activity } from 'lucide-react';
import { progressService } from '../services/workoutService';
import { WeightChart, BodyStatsChart } from '../components/charts/ProgressChart';
import { Modal, StatCard, Badge, Skeleton } from '../components/ui/index.jsx';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const generateSampleProgress = () => {
  const records = [];
  let weight = 85;
  let bodyFat = 22;
  let muscleMass = 40;
  for (let i = 90; i >= 0; i -= 7) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    weight -= Math.random() * 0.4;
    bodyFat -= Math.random() * 0.3;
    muscleMass += Math.random() * 0.2;
    records.push({
      _id: `sample-${i}`,
      date: d.toISOString(),
      weight: +weight.toFixed(1),
      bodyFat: +bodyFat.toFixed(1),
      muscleMass: +muscleMass.toFixed(1),
      waist: 85 - (90 - i) * 0.05,
      mood: ['great', 'good', 'okay'][Math.floor(Math.random() * 3)],
      energyLevel: Math.floor(Math.random() * 4) + 6,
    });
  }
  return records;
};

const MOOD_EMOJI = { great: '😄', good: '🙂', okay: '😐', tired: '😴', bad: '😞' };

export default function Progress() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    weight: '', bodyFat: '', muscleMass: '',
    waist: '', chest: '', hips: '',
    mood: 'good', energyLevel: 7, notes: ''
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await progressService.getAll({ limit: 60 });
        setRecords(data.length > 0 ? data : generateSampleProgress());
      } catch {
        setRecords(generateSampleProgress());
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await progressService.add(form);
      setRecords(prev => [...prev, data]);
      setModalOpen(false);
      toast.success('Progress logged! 📈');
      setForm({ weight: '', bodyFat: '', muscleMass: '', waist: '', chest: '', hips: '', mood: 'good', energyLevel: 7, notes: '' });
    } catch {
      toast.error('Failed to save progress');
    } finally {
      setSaving(false);
    }
  };

  // Chart data
  const weightChartData = records.map(r => ({
    date: new Date(r.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    weight: r.weight
  })).slice(-13);

  const bodyStatsData = records.map(r => ({
    date: new Date(r.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    bodyFat: r.bodyFat,
    muscleMass: r.muscleMass,
  })).slice(-13);

  const latest = records[records.length - 1] || {};
  const prev = records[records.length - 5] || {};

  const weightChange = latest.weight && prev.weight
    ? +(latest.weight - prev.weight).toFixed(1)
    : null;
  const fatChange = latest.bodyFat && prev.bodyFat
    ? +(latest.bodyFat - prev.bodyFat).toFixed(1)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Progress</h1>
          <p className="text-slate-500 mt-1 text-sm">{records.length} entries tracked</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Log Today
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Current Weight"
          value={latest.weight ? `${latest.weight}kg` : '—'}
          icon={<Scale size={22} />}
          color="orange"
          subtitle={weightChange !== null
            ? `${weightChange > 0 ? '+' : ''}${weightChange}kg from 4 wks ago`
            : 'No previous data'}
        />
        <StatCard
          title="Body Fat"
          value={latest.bodyFat ? `${latest.bodyFat}%` : '—'}
          icon={<Activity size={22} />}
          color="blue"
          subtitle={fatChange !== null ? `${fatChange > 0 ? '+' : ''}${fatChange}% change` : '—'}
        />
        <StatCard
          title="Muscle Mass"
          value={latest.muscleMass ? `${latest.muscleMass}kg` : '—'}
          icon={<TrendingUp size={22} />}
          color="green"
        />
        <StatCard
          title="Waist"
          value={latest.waist ? `${Math.round(latest.waist)}cm` : '—'}
          icon={<TrendingDown size={22} />}
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">Weight Trend</h2>
            {weightChange !== null && (
              <Badge variant={weightChange <= 0 ? 'success' : 'warning'}>
                {weightChange > 0 ? '+' : ''}{weightChange}kg
              </Badge>
            )}
          </div>
          {loading ? <Skeleton className="h-52 rounded-xl" /> : <WeightChart data={weightChartData} />}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">Body Composition</h2>
          </div>
          {loading ? <Skeleton className="h-52 rounded-xl" /> : <BodyStatsChart data={bodyStatsData} />}
        </div>
      </div>

      {/* History Table */}
      <div className="card overflow-hidden">
        <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-5">History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                {['Date', 'Weight', 'Body Fat', 'Muscle', 'Waist', 'Mood', 'Energy'].map(h => (
                  <th key={h} className="text-left py-3 px-3 text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="py-3 px-3"><div className="skeleton h-4 rounded w-16" /></td>
                    ))}
                  </tr>
                ))
              ) : (
                [...records].reverse().slice(0, 15).map((r, i) => (
                  <motion.tr
                    key={r._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-300">{formatDate(r.date)}</td>
                    <td className="py-3 px-3 font-bold text-orange-500">{r.weight ? `${r.weight}kg` : '—'}</td>
                    <td className="py-3 px-3 text-blue-500">{r.bodyFat ? `${r.bodyFat}%` : '—'}</td>
                    <td className="py-3 px-3 text-emerald-500">{r.muscleMass ? `${r.muscleMass}kg` : '—'}</td>
                    <td className="py-3 px-3 text-slate-500">{r.waist ? `${Math.round(r.waist)}cm` : '—'}</td>
                    <td className="py-3 px-3 text-lg">{r.mood ? MOOD_EMOJI[r.mood] : '—'}</td>
                    <td className="py-3 px-3">
                      {r.energyLevel ? (
                        <div className="flex items-center gap-1.5">
                          <div className="flex gap-0.5">
                            {Array.from({ length: 10 }).map((_, j) => (
                              <div key={j} className={`w-1.5 h-3 rounded-sm ${j < r.energyLevel ? 'bg-orange-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                            ))}
                          </div>
                          <span className="text-xs text-slate-400">{r.energyLevel}</span>
                        </div>
                      ) : '—'}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Progress Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Log Today's Progress" size="md">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'weight', label: 'Weight (kg)', placeholder: '80.5' },
              { key: 'bodyFat', label: 'Body Fat (%)', placeholder: '18.0' },
              { key: 'muscleMass', label: 'Muscle Mass (kg)', placeholder: '40.0' },
              { key: 'waist', label: 'Waist (cm)', placeholder: '82' },
              { key: 'chest', label: 'Chest (cm)', placeholder: '100' },
              { key: 'hips', label: 'Hips (cm)', placeholder: '95' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input
                  type="number"
                  step="0.1"
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="input-field"
                />
              </div>
            ))}
          </div>

          {/* Mood */}
          <div>
            <label className="label">Mood</label>
            <div className="flex gap-2 flex-wrap">
              {Object.entries(MOOD_EMOJI).map(([mood, emoji]) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, mood }))}
                  className={`px-3 py-2 rounded-xl border text-sm transition-all ${
                    form.mood === mood
                      ? 'border-orange-500 bg-orange-500/10 text-orange-500 font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {emoji} {mood}
                </button>
              ))}
            </div>
          </div>

          {/* Energy Level */}
          <div>
            <label className="label">Energy Level: {form.energyLevel}/10</label>
            <input
              type="range"
              min="1"
              max="10"
              value={form.energyLevel}
              onChange={e => setForm(f => ({ ...f, energyLevel: +e.target.value }))}
              className="w-full accent-orange-500"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>Drained</span><span>Energized</span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes (optional)</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="How are you feeling? Any observations?"
              rows={2}
              className="input-field resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full"
          >
            {saving ? 'Saving...' : 'Log Progress'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
