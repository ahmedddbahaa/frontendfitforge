import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Dumbbell, SlidersHorizontal } from 'lucide-react';
import { workoutService } from '../services/workoutService';
import WorkoutCard from '../components/workout/WorkoutCard';
import WorkoutForm from '../components/workout/WorkoutForm';
import { Modal, CardSkeleton, Badge } from '../components/ui/index.jsx';
import { SAMPLE_WORKOUTS } from '../utils/helpers';
import toast from 'react-hot-toast';

const CATEGORIES = ['all', 'strength', 'cardio', 'hiit', 'yoga', 'flexibility', 'sports'];
const DIFFICULTIES = ['all', 'beginner', 'intermediate', 'advanced'];

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editWorkout, setEditWorkout] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [showCompleted, setShowCompleted] = useState(true);

  useEffect(() => { fetchWorkouts(); }, []);

  const fetchWorkouts = async () => {
    setLoading(true);
    try {
      const { data } = await workoutService.getAll();
      setWorkouts(data);
    } catch {
      // Use sample data for demo
      setWorkouts(SAMPLE_WORKOUTS.map((w, i) => ({ ...w, _id: `sample-${i}`, isCompleted: i === 0 })));
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      const { data } = await workoutService.create(form);
      setWorkouts(prev => [data, ...prev]);
      setModalOpen(false);
      toast.success('Workout created! 💪');
    } catch {
      toast.error('Failed to create workout');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      const { data } = await workoutService.update(editWorkout._id, form);
      setWorkouts(prev => prev.map(w => w._id === data._id ? data : w));
      setEditWorkout(null);
      setModalOpen(false);
      toast.success('Workout updated!');
    } catch {
      toast.error('Failed to update workout');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await workoutService.delete(id);
      setWorkouts(prev => prev.filter(w => w._id !== id));
      toast.success('Workout deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleComplete = async (id) => {
    try {
      const { data } = await workoutService.complete(id);
      setWorkouts(prev => prev.map(w => w._id === id ? data : w));
      toast.success('Workout completed! 🎉');
    } catch {
      // Optimistic update for demo
      setWorkouts(prev => prev.map(w => w._id === id ? { ...w, isCompleted: true } : w));
      toast.success('Workout completed! 🎉');
    }
  };

  const openEdit = (workout) => {
    setEditWorkout(workout);
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditWorkout(null);
    setModalOpen(true);
  };

  const filtered = workouts.filter(w => {
    const matchSearch = w.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'all' || w.category === category;
    const matchDiff = difficulty === 'all' || w.difficulty === difficulty;
    const matchCompleted = showCompleted || !w.isCompleted;
    return matchSearch && matchCat && matchDiff && matchCompleted;
  });

  const completedCount = workouts.filter(w => w.isCompleted).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Workouts</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {workouts.length} total • <span className="text-emerald-500 font-semibold">{completedCount} completed</span>
          </p>
        </div>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={openCreate}
          className="btn-primary flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus size={18} /> New Workout
        </motion.button>
      </div>

      {/* Filters Bar */}
      <div className="card p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search workouts..."
            className="input-field pl-9"
          />
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                category === cat
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-orange-500/10 hover:text-orange-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Difficulty + completed toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            {DIFFICULTIES.map(d => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                  difficulty === d
                    ? 'bg-slate-800 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 ml-auto cursor-pointer">
            <div
              onClick={() => setShowCompleted(p => !p)}
              className={`w-10 h-5 rounded-full transition-colors relative ${showCompleted ? 'bg-orange-500' : 'bg-slate-300 dark:bg-slate-600'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${showCompleted ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-xs text-slate-500 font-medium">Show completed</span>
          </label>
        </div>
      </div>

      {/* Workout Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="text-center py-20 card"
        >
          <Dumbbell size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">No workouts found</h3>
          <p className="text-slate-500 text-sm mb-6">
            {search || category !== 'all' || difficulty !== 'all'
              ? 'Try adjusting your filters'
              : "You haven't created any workouts yet"}
          </p>
          <button onClick={openCreate} className="btn-primary inline-flex items-center gap-2">
            <Plus size={16} /> Create First Workout
          </button>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map(workout => (
              <WorkoutCard
                key={workout._id}
                workout={workout}
                onComplete={handleComplete}
                onDelete={handleDelete}
                onEdit={openEdit}
              />
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditWorkout(null); }}
        title={editWorkout ? 'Edit Workout' : 'Create New Workout'}
        size="lg"
      >
        <WorkoutForm
          initial={editWorkout}
          onSubmit={editWorkout ? handleUpdate : handleCreate}
          loading={saving}
        />
      </Modal>
    </div>
  );
}
