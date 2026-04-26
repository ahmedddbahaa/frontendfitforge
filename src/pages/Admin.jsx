import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Dumbbell, Calendar, Crown, TrendingUp, ShieldCheck, Search } from 'lucide-react';
import { adminService } from '../services/workoutService';
import { StatCard, Badge, Skeleton } from '../components/ui/index.jsx';
import { WorkoutFrequencyChart } from '../components/charts/ProgressChart';
import { formatDate, planColors } from '../utils/helpers';

const SAMPLE_STATS = {
  totalUsers: 1284,
  totalWorkouts: 18473,
  totalBookings: 3891,
  premiumUsers: 642,
  recentUsers: [
    { _id: 'u1', name: 'Alex Johnson', email: 'alex@example.com', createdAt: new Date().toISOString(), subscription: { plan: 'premium' } },
    { _id: 'u2', name: 'Maria Garcia', email: 'maria@example.com', createdAt: new Date(Date.now() - 86400000).toISOString(), subscription: { plan: 'basic' } },
    { _id: 'u3', name: 'James Wilson', email: 'james@example.com', createdAt: new Date(Date.now() - 172800000).toISOString(), subscription: { plan: 'free' } },
    { _id: 'u4', name: 'Sophie Chen', email: 'sophie@example.com', createdAt: new Date(Date.now() - 259200000).toISOString(), subscription: { plan: 'premium' } },
    { _id: 'u5', name: 'Omar Hassan', email: 'omar@example.com', createdAt: new Date(Date.now() - 345600000).toISOString(), subscription: { plan: 'basic' } },
  ],
  recentBookings: [
    { _id: 'b1', user: { name: 'Alex Johnson' }, trainer: { name: 'Marcus Steel' }, createdAt: new Date().toISOString(), status: 'confirmed' },
    { _id: 'b2', user: { name: 'Maria Garcia' }, trainer: { name: 'Sofia Rodriguez' }, createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'pending' },
    { _id: 'b3', user: { name: 'James Wilson' }, trainer: { name: 'Jordan Kim' }, createdAt: new Date(Date.now() - 172800000).toISOString(), status: 'completed' },
  ],
};

const GROWTH_DATA = [
  { week: 'W1', workouts: 210, calories: 98000 },
  { week: 'W2', workouts: 245, calories: 112000 },
  { week: 'W3', workouts: 290, calories: 134000 },
  { week: 'W4', workouts: 278, calories: 128000 },
  { week: 'W5', workouts: 320, calories: 148000 },
  { week: 'W6', workouts: 355, calories: 163000 },
  { week: 'W7', workouts: 398, calories: 182000 },
  { week: 'W8', workouts: 421, calories: 194000 },
];

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await adminService.getStats();
        setStats(data);
      } catch {
        setStats(SAMPLE_STATS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredUsers = (stats?.recentUsers || []).filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
          <ShieldCheck size={22} className="text-orange-500" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm">Platform overview and management</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card"><Skeleton className="h-24 rounded-xl" /></div>
          ))
        ) : (
          <>
            <StatCard title="Total Users" value={stats?.totalUsers?.toLocaleString()} icon={<Users size={22} />} color="orange" change={14} />
            <StatCard title="Total Workouts" value={stats?.totalWorkouts?.toLocaleString()} icon={<Dumbbell size={22} />} color="blue" change={22} />
            <StatCard title="Total Bookings" value={stats?.totalBookings?.toLocaleString()} icon={<Calendar size={22} />} color="purple" change={18} />
            <StatCard title="Premium Users" value={stats?.premiumUsers?.toLocaleString()} icon={<Crown size={22} />} color="green"
              subtitle={`${Math.round((stats?.premiumUsers / stats?.totalUsers) * 100)}% conversion`} />
          </>
        )}
      </div>

      {/* Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">Platform Activity</h2>
            <p className="text-xs text-slate-400">Weekly workout completions</p>
          </div>
          <Badge variant="success"><TrendingUp size={10} /> +18% this month</Badge>
        </div>
        <WorkoutFrequencyChart data={GROWTH_DATA} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {['overview', 'users', 'bookings'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
              activeTab === tab
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Users */}
          <div className="card">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-5">Recent Sign-ups</h2>
            {loading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
            ) : (
              <div className="space-y-3">
                {stats?.recentUsers?.map((u, i) => (
                  <motion.div key={u._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {u.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">{u.name}</p>
                      <p className="text-xs text-slate-400 truncate">{u.email}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${planColors[u.subscription?.plan || 'free']}`}>
                        {u.subscription?.plan || 'free'}
                      </span>
                      <span className="text-xs text-slate-400">{formatDate(u.createdAt)}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Bookings */}
          <div className="card">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-5">Recent Bookings</h2>
            {loading ? (
              <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
            ) : (
              <div className="space-y-3">
                {stats?.recentBookings?.map((b, i) => (
                  <motion.div key={b._id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {b.user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-800 dark:text-white">{b.user?.name}</p>
                      <p className="text-xs text-slate-400">with {b.trainer?.name}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge variant={b.status === 'confirmed' ? 'success' : b.status === 'completed' ? 'info' : 'warning'}>
                        {b.status}
                      </Badge>
                      <span className="text-xs text-slate-400">{formatDate(b.createdAt)}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">All Users</h2>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search users..."
                className="pl-8 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 rounded-xl border border-transparent focus:border-orange-500/50 outline-none text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  {['User', 'Email', 'Plan', 'Role', 'Joined'].map(h => (
                    <th key={h} className="text-left py-3 px-3 text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u, i) => (
                  <tr key={u._id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {u.name.charAt(0)}
                        </div>
                        <span className="font-semibold text-slate-800 dark:text-white">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-500">{u.email}</td>
                    <td className="py-3 px-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${planColors[u.subscription?.plan || 'free']}`}>
                        {u.subscription?.plan || 'free'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <Badge variant={u.role === 'admin' ? 'brand' : 'muted'}>{u.role || 'user'}</Badge>
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-xs">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-5">Recent Bookings</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  {['Client', 'Trainer', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left py-3 px-3 text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats?.recentBookings?.map((b, i) => (
                  <tr key={b._id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-3 font-semibold text-slate-800 dark:text-white">{b.user?.name}</td>
                    <td className="py-3 px-3 text-slate-500">{b.trainer?.name}</td>
                    <td className="py-3 px-3">
                      <Badge variant={b.status === 'confirmed' ? 'success' : b.status === 'completed' ? 'info' : 'warning'}>
                        {b.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-xs">{formatDate(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
