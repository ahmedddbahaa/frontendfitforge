import { motion } from 'framer-motion';
import { Clock, Flame, Dumbbell, CheckCircle2, MoreVertical, Play, Trash2, Edit } from 'lucide-react';
import { categoryColors, difficultyColors } from '../../utils/helpers';
import { useState } from 'react';

export default function WorkoutCard({ workout, onComplete, onDelete, onEdit }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -3 }}
      className={`card relative group transition-all duration-300 ${
        workout.isCompleted
          ? 'border-emerald-500/20 bg-emerald-500/3'
          : 'hover:border-orange-400/30 hover:shadow-lg hover:shadow-orange-500/5'
      }`}
    >
      {/* Completed overlay */}
      {workout.isCompleted && (
        <div className="absolute top-3 right-3">
          <CheckCircle2 size={20} className="text-emerald-500" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 pr-4">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-tight">{workout.title}</h3>
          {workout.description && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{workout.description}</p>
          )}
        </div>
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 opacity-0 group-hover:opacity-100 transition-all"
          >
            <MoreVertical size={16} className="text-slate-500" />
          </button>
          {menuOpen && (
            <div
              className="absolute right-0 top-8 w-40 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-10 overflow-hidden"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button onClick={() => { onEdit?.(workout); setMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300">
                <Edit size={14} /> Edit
              </button>
              {!workout.isCompleted && (
                <button onClick={() => { onComplete?.(workout._id); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-emerald-50 dark:hover:bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 size={14} /> Mark Done
                </button>
              )}
              <button onClick={() => { onDelete?.(workout._id); setMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-red-50 dark:hover:bg-red-500/10 text-red-500">
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${categoryColors[workout.category] || 'bg-slate-100 text-slate-500'}`}>
          {workout.category}
        </span>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${difficultyColors[workout.difficulty] || 'bg-slate-100 text-slate-500'}`}>
          {workout.difficulty}
        </span>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mb-4">
        <div className="flex items-center gap-1.5">
          <Clock size={14} className="text-blue-400" />
          <span>{workout.duration} min</span>
        </div>
        {workout.caloriesBurned && (
          <div className="flex items-center gap-1.5">
            <Flame size={14} className="text-orange-400" />
            <span>{workout.caloriesBurned} kcal</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Dumbbell size={14} className="text-purple-400" />
          <span>{workout.exercises?.length || 0} exercises</span>
        </div>
      </div>

      {/* Exercises preview */}
      {workout.exercises?.length > 0 && (
        <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-700 pt-4">
          {workout.exercises.slice(0, 3).map((ex, i) => (
            <div key={i} className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">{ex.name}</span>
              <span className="font-mono text-slate-400">
                {ex.sets && ex.reps ? `${ex.sets}×${ex.reps}` : ex.duration ? `${ex.duration}s` : ''}
                {ex.weight ? ` @ ${ex.weight}kg` : ''}
              </span>
            </div>
          ))}
          {workout.exercises.length > 3 && (
            <p className="text-xs text-orange-500 font-medium">+{workout.exercises.length - 3} more</p>
          )}
        </div>
      )}

      {/* Start button */}
      {!workout.isCompleted && (
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => onComplete?.(workout._id)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-orange-500/10 hover:bg-orange-500 text-orange-500 hover:text-white font-semibold text-sm transition-all duration-200"
        >
          <Play size={14} fill="currentColor" />
          Start Workout
        </motion.button>
      )}
    </motion.div>
  );
}
