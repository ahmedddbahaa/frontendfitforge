import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/index.jsx';

const emptyExercise = { name: '', sets: '', reps: '', weight: '', duration: '', muscleGroup: '', notes: '' };

const categoryOptions = [
  { value: 'strength', label: 'Strength' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'hiit', label: 'HIIT' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'sports', label: 'Sports' },
];

const difficultyOptions = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export default function WorkoutForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || {
    title: '', description: '', category: 'strength',
    difficulty: 'beginner', duration: 45, caloriesBurned: 0,
    exercises: [{ ...emptyExercise }]
  });

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleExercise = (i, field, val) => {
    const exs = [...form.exercises];
    exs[i] = { ...exs[i], [field]: val };
    setForm(f => ({ ...f, exercises: exs }));
  };

  const addExercise = () => setForm(f => ({ ...f, exercises: [...f.exercises, { ...emptyExercise }] }));

  const removeExercise = (i) => {
    const exs = form.exercises.filter((_, idx) => idx !== i);
    setForm(f => ({ ...f, exercises: exs }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        <Input label="Workout Title *" name="title" value={form.title}
          onChange={handleChange} placeholder="e.g. Upper Body Power" required />
        <Textarea label="Description" name="description" value={form.description}
          onChange={handleChange} placeholder="Brief description of this workout" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select label="Category" name="category" value={form.category}
          onChange={handleChange} options={categoryOptions} />
        <Select label="Difficulty" name="difficulty" value={form.difficulty}
          onChange={handleChange} options={difficultyOptions} />
        <Input label="Duration (min)" name="duration" type="number" value={form.duration}
          onChange={handleChange} min="1" />
        <Input label="Est. Calories" name="caloriesBurned" type="number" value={form.caloriesBurned}
          onChange={handleChange} min="0" />
      </div>

      {/* Exercises */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-800 dark:text-white">Exercises</h3>
          <Button type="button" variant="ghost" size="sm" icon={<Plus size={14} />} onClick={addExercise}>
            Add Exercise
          </Button>
        </div>
        <div className="space-y-4">
          {form.exercises.map((ex, i) => (
            <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-orange-500">Exercise {i + 1}</span>
                {form.exercises.length > 1 && (
                  <button type="button" onClick={() => removeExercise(i)}
                    className="p-1 rounded text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Exercise name *" value={ex.name}
                  onChange={(e) => handleExercise(i, 'name', e.target.value)} required />
                <Input placeholder="Muscle group" value={ex.muscleGroup}
                  onChange={(e) => handleExercise(i, 'muscleGroup', e.target.value)} />
                <Input placeholder="Sets" type="number" value={ex.sets}
                  onChange={(e) => handleExercise(i, 'sets', e.target.value)} />
                <Input placeholder="Reps (e.g. 8-12)" value={ex.reps}
                  onChange={(e) => handleExercise(i, 'reps', e.target.value)} />
                <Input placeholder="Weight (kg)" type="number" value={ex.weight}
                  onChange={(e) => handleExercise(i, 'weight', e.target.value)} />
                <Input placeholder="Duration (sec)" type="number" value={ex.duration}
                  onChange={(e) => handleExercise(i, 'duration', e.target.value)} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <Button type="submit" fullWidth loading={loading}>
        {initial ? 'Update Workout' : 'Create Workout'}
      </Button>
    </form>
  );
}
