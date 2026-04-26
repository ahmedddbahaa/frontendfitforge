import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, Flame, TrendingUp, Calendar, ChevronRight, Trophy, Zap, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { workoutService, progressService } from '../services/workoutService';
import { StatCard, CardSkeleton, Badge } from '../components/ui/index.jsx';
import { WeightChart, WorkoutFrequencyChart } from '../components/charts/ProgressChart';
import { formatDate, categoryColors } from '../utils/helpers';

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } }
};
const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

// Generate sample chart data
const generateWeightData = () => {
  const data = [];
  let w = 82;
  for (let i = 12; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i * 7);
    w += (Math.random() - 0.55) * 0.8;
    data.push({ date: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }), weight: +w.toFixed(1) });
  }
  return data;
};

const generateFreqData = () => {
  return ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'].map(week => ({
    week,
    workouts: Math.floor(Math.random() * 4) + 2,
    calories: Math.floor(Math.random() * 800) + 1200,
  }));
};

export default function Dashboard() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weightData] = useState(generateWeightData);
  const [freqData] = useState(generateFreqData);

  useEffect(() => {
    const load = async () => {
      try {
        const [wRes, pRes] = await Promise.all([
          workoutService.getAll(),
          progressService.getAll({ limit: 10 })
        ]);
        setWorkouts(wRes.data);
        setProgress(pRes.data);
      } catch {
        // Use sample data if API unavailable
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const completedCount = workouts.filter(w => w.isCompleted).length;
  const totalCalories = workouts.filter(w => w.isCompleted).reduce((s, w) => s + (w.caloriesBurned || 0), 0);
  const latestWeight = progress[progress.length - 1]?.weight || user?.profile?.weight || '--';
  const streak = 7; // Sample streak

  const recentWorkouts = workouts.slice(0, 4);

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6">
      {/* Welcome Header */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 px-4 py-2 rounded-xl">
            <Zap size={16} className="text-orange-500" fill="currentColor" />
            <span className="text-sm font-bold text-orange-500">{streak} Day Streak 🔥</span>
          </div>
          <Link to="/workouts" className="btn-primary text-sm px-4 py-2.5">
            + New Workout
          </Link>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard title="Workouts Done" value={completedCount} icon={<Dumbbell size={22} />} color="orange" change={12} />
            <StatCard title="Calories Burned" value={`${(totalCalories / 1000).toFixed(1)}k`} icon={<Flame size={22} />} color="red" change={8} />
            <StatCard title="Current Weight" value={`${latestWeight}kg`} icon={<TrendingUp size={22} />} color="blue" subtitle="Body weight" />
            <StatCard title="Sessions Booked" value="3" icon={<Calendar size={22} />} color="green" change={50} />
          </>
        )}
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={item} className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-lg text-slate-900 dark:text-white">Weight Progress</h2>
              <p className="text-xs text-slate-400 mt-0.5">Last 13 weeks</p>
            </div>
            <Badge variant="success">↓ 2.1kg</Badge>
          </div>
          <WeightChart data={weightData} />
        </motion.div>

        <motion.div variants={item} className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-lg text-slate-900 dark:text-white">Workout Frequency</h2>
              <p className="text-xs text-slate-400 mt-0.5">Weekly overview</p>
            </div>
            <Badge variant="info">Avg 3.4/wk</Badge>
          </div>
          <WorkoutFrequencyChart data={freqData} />
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Workouts */}
        <motion.div variants={item} className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">Recent Workouts</h2>
            <Link to="/workouts" className="text-sm text-orange-500 hover:text-orange-400 font-semibold flex items-center gap-1">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 skeleton rounded-xl" />
              ))}
            </div>
          ) : recentWorkouts.length === 0 ? (
            <div className="text-center py-12">
              <Dumbbell size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-slate-500">No workouts yet</p>
              <Link to="/workouts" className="text-orange-500 text-sm font-semibold mt-2 inline-block">
                Create your first workout →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentWorkouts.map((w) => (
                <div key={w._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
                    <Dumbbell size={18} className="text-orange-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">{w.title}</p>
                    <p className="text-xs text-slate-400">{w.duration} min • {w.exercises?.length} exercises</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${categoryColors[w.category] || 'bg-slate-100 text-slate-500'}`}>
                      {w.category}
                    </span>
                    {w.isCompleted && (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500">Done</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick Actions + Goals */}
        <motion.div variants={item} className="space-y-4">
          {/* Goal Card */}
          <div className="card bg-gradient-to-br from-orange-500 to-amber-500 border-0 text-white">
            <div className="flex items-center gap-3 mb-4">
              <Target size={22} />
              <h3 className="font-bold">Your Goal</h3>
            </div>
            <p className="text-2xl font-bold capitalize mb-1">
              {user?.profile?.goal?.replace('_', ' ') || 'Set your goal'}
            </p>
            <p className="text-orange-100 text-sm">
              {user?.profile?.fitnessLevel || 'Beginner'} • {user?.profile?.height ? `${user.profile.height}cm` : '—'}
            </p>
            <div className="mt-4 h-1.5 bg-white/20 rounded-full">
              <div className="h-full w-3/5 bg-white rounded-full" />
            </div>
            <p className="text-xs text-orange-100 mt-1">60% to monthly goal</p>
          </div>

          {/* Quick Links */}
          <div className="card">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: 'Log Progress', path: '/progress', icon: TrendingUp, color: 'text-blue-500 bg-blue-500/10' },
                { label: 'Book Trainer', path: '/trainers', icon: Calendar, color: 'text-purple-500 bg-purple-500/10' },
                { label: 'View Nutrition', path: '/nutrition', icon: Trophy, color: 'text-emerald-500 bg-emerald-500/10' },
              ].map(({ label, path, icon: Icon, color }) => (
                <Link key={path} to={path}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                    <Icon size={15} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-orange-500 transition-colors">{label}</span>
                  <ChevronRight size={14} className="ml-auto text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
