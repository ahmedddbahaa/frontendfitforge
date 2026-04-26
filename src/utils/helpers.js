export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
};

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit'
  });
};

export const getInitials = (name) => {
  return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
};

export const categoryColors = {
  strength: 'bg-orange-500/10 text-orange-500',
  cardio: 'bg-blue-500/10 text-blue-500',
  hiit: 'bg-red-500/10 text-red-500',
  yoga: 'bg-purple-500/10 text-purple-500',
  flexibility: 'bg-green-500/10 text-green-500',
  sports: 'bg-amber-500/10 text-amber-500',
};

export const difficultyColors = {
  beginner: 'bg-emerald-500/10 text-emerald-500',
  intermediate: 'bg-amber-500/10 text-amber-500',
  advanced: 'bg-red-500/10 text-red-500',
};

export const goalLabels = {
  lose_weight: 'Lose Weight',
  gain_muscle: 'Gain Muscle',
  maintain: 'Maintain',
  endurance: 'Endurance',
};

export const planColors = {
  free: 'bg-slate-500/10 text-slate-400',
  basic: 'bg-blue-500/10 text-blue-400',
  premium: 'bg-orange-500/10 text-orange-400',
};

export const SAMPLE_WORKOUTS = [
  {
    title: 'Upper Body Power',
    description: 'Build strength in chest, shoulders and arms',
    category: 'strength',
    difficulty: 'intermediate',
    duration: 60,
    caloriesBurned: 380,
    exercises: [
      { name: 'Bench Press', sets: 4, reps: '8-10', weight: 80, muscleGroup: 'Chest' },
      { name: 'Overhead Press', sets: 3, reps: '8-10', weight: 55, muscleGroup: 'Shoulders' },
      { name: 'Pull-Ups', sets: 4, reps: '8-12', muscleGroup: 'Back' },
      { name: 'Tricep Dips', sets: 3, reps: '12-15', muscleGroup: 'Triceps' },
      { name: 'Bicep Curls', sets: 3, reps: '12', weight: 22.5, muscleGroup: 'Biceps' },
    ]
  },
  {
    title: 'HIIT Cardio Blast',
    description: '30-minute high intensity interval training',
    category: 'hiit',
    difficulty: 'advanced',
    duration: 30,
    caloriesBurned: 450,
    exercises: [
      { name: 'Burpees', sets: 4, reps: '15', muscleGroup: 'Full Body' },
      { name: 'Mountain Climbers', sets: 4, duration: 45, muscleGroup: 'Core' },
      { name: 'Jump Squats', sets: 4, reps: '20', muscleGroup: 'Legs' },
      { name: 'High Knees', sets: 4, duration: 45, muscleGroup: 'Cardio' },
    ]
  },
  {
    title: 'Leg Day Destroyer',
    description: 'Complete lower body strength workout',
    category: 'strength',
    difficulty: 'intermediate',
    duration: 75,
    caloriesBurned: 420,
    exercises: [
      { name: 'Back Squats', sets: 5, reps: '5', weight: 100, muscleGroup: 'Quads' },
      { name: 'Romanian Deadlifts', sets: 4, reps: '10', weight: 80, muscleGroup: 'Hamstrings' },
      { name: 'Leg Press', sets: 3, reps: '15', weight: 160, muscleGroup: 'Quads' },
      { name: 'Calf Raises', sets: 4, reps: '20', muscleGroup: 'Calves' },
    ]
  }
];
