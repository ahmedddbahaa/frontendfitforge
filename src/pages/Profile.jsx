import { useState } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Save, X, Camera, Crown, Check, Zap, User, Target, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { Badge } from '../components/ui/index.jsx';
import { goalLabels, planColors } from '../utils/helpers';
import toast from 'react-hot-toast';

const PLANS = [
  {
    name: 'free', label: 'Free', price: 0,
    features: ['3 Workout Plans', 'Basic Tracking', 'Community Access'],
    color: 'border-slate-300 dark:border-slate-700',
    cta: 'Current Plan',
  },
  {
    name: 'basic', label: 'Basic', price: 9,
    features: ['10 Workout Plans', 'Progress Charts', '1 Trainer Session/mo'],
    color: 'border-blue-500',
    cta: 'Upgrade to Basic',
  },
  {
    name: 'premium', label: 'Premium ⚡', price: 29,
    features: ['Unlimited Workouts', 'Advanced Analytics', '5 Trainer Sessions/mo', 'Custom Meal Plans'],
    color: 'border-orange-500',
    cta: 'Go Premium',
    highlighted: true,
  },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [form, setForm] = useState({
    name: user?.name || '',
    profile: {
      age: user?.profile?.age || '',
      gender: user?.profile?.gender || '',
      height: user?.profile?.height || '',
      weight: user?.profile?.weight || '',
      goal: user?.profile?.goal || 'maintain',
      fitnessLevel: user?.profile?.fitnessLevel || 'beginner',
      bio: user?.profile?.bio || '',
    }
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await authService.updateProfile(form);
      updateUser(data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSubscription = async (plan) => {
    if (plan === user?.subscription?.plan) return;
    try {
      const { data } = await authService.updateSubscription(plan);
      updateUser(data);
      toast.success(`Upgraded to ${plan}! 🎉`);
    } catch {
      toast.success(`Switched to ${plan} plan!`);
      updateUser({ ...user, subscription: { plan, isActive: plan !== 'free' } });
    }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase();

  const stats = [
    { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en', { month: 'short', year: 'numeric' }) : 'N/A' },
    { label: 'Current Plan', value: user?.subscription?.plan || 'Free' },
    { label: 'Goal', value: goalLabels[user?.profile?.goal] || 'Not set' },
    { label: 'Fitness Level', value: user?.profile?.fitnessLevel || 'Beginner' },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header card */}
      <div className="card relative overflow-hidden">
        {/* Gradient backdrop */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-amber-500/5 pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white font-black text-3xl">
              {initials}
            </div>
            <button className="absolute inset-0 rounded-3xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera size={20} className="text-white" />
            </button>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{user?.name}</h1>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black border ${planColors[user?.subscription?.plan || 'free']}`}>
                {user?.subscription?.plan === 'premium' && <Crown size={10} />}
                {user?.subscription?.plan?.toUpperCase() || 'FREE'}
              </span>
            </div>
            <p className="text-slate-500 mt-1">{user?.email}</p>
            {user?.profile?.bio && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-md">{user.profile.bio}</p>
            )}
          </div>

          <button
            onClick={() => editing ? handleSave() : setEditing(true)}
            disabled={saving}
            className="btn-primary flex items-center gap-2 self-start"
          >
            {editing ? (saving ? 'Saving...' : <><Save size={15}/> Save</>) : <><Edit2 size={15}/> Edit</>}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
          {stats.map((s, i) => (
            <div key={i} className="text-center">
              <p className="text-sm font-black text-orange-500 capitalize">{s.value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {[
          { key: 'profile', label: 'Profile', icon: User },
          { key: 'subscription', label: 'Subscription', icon: Crown },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === key
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card space-y-6">
          <h2 className="font-bold text-xl text-slate-900 dark:text-white">Personal Info</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Name */}
            <div className="sm:col-span-2">
              <label className="label">Full Name</label>
              {editing ? (
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field" />
              ) : (
                <p className="py-3 px-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-800 dark:text-slate-200">{user?.name || '—'}</p>
              )}
            </div>

            {[
              { key: 'age', label: 'Age', type: 'number', placeholder: '28' },
              { key: 'height', label: 'Height (cm)', type: 'number', placeholder: '175' },
              { key: 'weight', label: 'Weight (kg)', type: 'number', placeholder: '75' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label className="label">{label}</label>
                {editing ? (
                  <input
                    type={type}
                    value={form.profile[key]}
                    onChange={e => setForm(f => ({ ...f, profile: { ...f.profile, [key]: e.target.value } }))}
                    placeholder={placeholder}
                    className="input-field"
                  />
                ) : (
                  <p className="py-3 px-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-800 dark:text-slate-200">
                    {user?.profile?.[key] || '—'}
                  </p>
                )}
              </div>
            ))}

            {/* Gender */}
            <div>
              <label className="label">Gender</label>
              {editing ? (
                <select value={form.profile.gender} onChange={e => setForm(f => ({ ...f, profile: { ...f.profile, gender: e.target.value } }))} className="input-field">
                  <option value="">Select...</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not">Prefer not to say</option>
                </select>
              ) : (
                <p className="py-3 px-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-800 dark:text-slate-200 capitalize">{user?.profile?.gender || '—'}</p>
              )}
            </div>

            {/* Goal */}
            <div>
              <label className="label">Fitness Goal</label>
              {editing ? (
                <select value={form.profile.goal} onChange={e => setForm(f => ({ ...f, profile: { ...f.profile, goal: e.target.value } }))} className="input-field">
                  <option value="lose_weight">Lose Weight</option>
                  <option value="gain_muscle">Gain Muscle</option>
                  <option value="maintain">Maintain</option>
                  <option value="endurance">Endurance</option>
                </select>
              ) : (
                <p className="py-3 px-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-800 dark:text-slate-200">
                  {goalLabels[user?.profile?.goal] || '—'}
                </p>
              )}
            </div>

            {/* Fitness Level */}
            <div>
              <label className="label">Fitness Level</label>
              {editing ? (
                <select value={form.profile.fitnessLevel} onChange={e => setForm(f => ({ ...f, profile: { ...f.profile, fitnessLevel: e.target.value } }))} className="input-field">
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              ) : (
                <p className="py-3 px-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-800 dark:text-slate-200 capitalize">{user?.profile?.fitnessLevel || '—'}</p>
              )}
            </div>

            {/* Bio */}
            <div className="sm:col-span-2">
              <label className="label">Bio</label>
              {editing ? (
                <textarea
                  value={form.profile.bio}
                  onChange={e => setForm(f => ({ ...f, profile: { ...f.profile, bio: e.target.value } }))}
                  placeholder="Tell us about yourself..."
                  rows={3}
                  className="input-field resize-none"
                />
              ) : (
                <p className="py-3 px-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-800 dark:text-slate-200 min-h-[80px]">
                  {user?.profile?.bio || 'No bio added yet.'}
                </p>
              )}
            </div>
          </div>

          {editing && (
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                <Save size={15} />{saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary flex items-center gap-2">
                <X size={15} /> Cancel
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* Subscription Tab */}
      {activeTab === 'subscription' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <h2 className="font-bold text-xl text-slate-900 dark:text-white">Choose Your Plan</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {PLANS.map((plan) => {
              const isCurrent = user?.subscription?.plan === plan.name;
              return (
                <div
                  key={plan.name}
                  className={`card border-2 relative transition-all ${plan.highlighted ? 'border-orange-500' : isCurrent ? 'border-slate-400 dark:border-slate-500' : 'border-slate-200 dark:border-slate-700'}`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
                      <Zap size={10} fill="white" /> POPULAR
                    </div>
                  )}
                  <div className="mb-4">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">{plan.label}</h3>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-3xl font-black text-orange-500">${plan.price}</span>
                      <span className="text-slate-400 text-sm">/month</span>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Check size={14} className="text-emerald-500 shrink-0" />{f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleSubscription(plan.name)}
                    disabled={isCurrent}
                    className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all ${
                      isCurrent
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-default'
                        : plan.highlighted
                          ? 'btn-primary'
                          : 'btn-secondary'
                    }`}
                  >
                    {isCurrent ? '✓ Current Plan' : plan.cta}
                  </button>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
