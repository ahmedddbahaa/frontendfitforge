import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Droplets, Apple, Flame, ChevronDown, ChevronUp, Trash2, Check } from 'lucide-react';
import { nutritionService } from '../services/workoutService';
import { MacroDonut, CalorieBar } from '../components/charts/NutritionChart';
import { Modal, Badge, Skeleton } from '../components/ui/index.jsx';
import toast from 'react-hot-toast';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const MEAL_ICONS = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
};

const SAMPLE_FOODS = [
  { name: 'Oatmeal', calories: 150, protein: 5, carbs: 27, fat: 3, quantity: '100g' },
  { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, quantity: '100g' },
  { name: 'Brown Rice', calories: 216, protein: 5, carbs: 45, fat: 1.8, quantity: '1 cup' },
  { name: 'Whey Protein', calories: 120, protein: 25, carbs: 3, fat: 1, quantity: '1 scoop' },
  { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, quantity: '1 medium' },
  { name: 'Greek Yogurt', calories: 100, protein: 17, carbs: 6, fat: 0.7, quantity: '170g' },
  { name: 'Eggs', calories: 78, protein: 6, carbs: 0.6, fat: 5, quantity: '1 large' },
  { name: 'Almonds', calories: 164, protein: 6, carbs: 6, fat: 14, quantity: '28g' },
  { name: 'Sweet Potato', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, quantity: '100g' },
  { name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, quantity: '100g' },
];

const DAILY_GOALS = { calories: 2200, protein: 165, carbs: 250, fat: 70 };

export default function Nutrition() {
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState('breakfast');
  const [expandedMeal, setExpandedMeal] = useState('breakfast');
  const [water, setWater] = useState(4);
  const [foodSearch, setFoodSearch] = useState('');
  const [meals, setMeals] = useState({
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await nutritionService.getAll();
        if (data.length > 0) {
          const latest = data[0];
          // Reconstruct meals from response
          const m = { breakfast: [], lunch: [], dinner: [], snack: [] };
          latest.meals?.forEach(meal => {
            if (m[meal.name]) m[meal.name] = meal.items || [];
          });
          setMeals(m);
          setWater(latest.water || 4);
        } else {
          // Load sample data
          setMeals({
            breakfast: [
              { name: 'Oatmeal', calories: 150, protein: 5, carbs: 27, fat: 3, quantity: '100g' },
              { name: 'Whey Protein', calories: 120, protein: 25, carbs: 3, fat: 1, quantity: '1 scoop' },
            ],
            lunch: [
              { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, quantity: '150g' },
              { name: 'Brown Rice', calories: 216, protein: 5, carbs: 45, fat: 1.8, quantity: '1 cup' },
            ],
            dinner: [
              { name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, quantity: '150g' },
              { name: 'Sweet Potato', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, quantity: '150g' },
            ],
            snack: [
              { name: 'Greek Yogurt', calories: 100, protein: 17, carbs: 6, fat: 0.7, quantity: '170g' },
            ],
          });
        }
      } catch {
        setMeals({
          breakfast: [{ name: 'Oatmeal', calories: 150, protein: 5, carbs: 27, fat: 3, quantity: '100g' }],
          lunch: [{ name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, quantity: '100g' }],
          dinner: [],
          snack: [],
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totals = Object.values(meals).flat().reduce((acc, item) => ({
    calories: acc.calories + (item.calories || 0),
    protein: acc.protein + (item.protein || 0),
    carbs: acc.carbs + (item.carbs || 0),
    fat: acc.fat + (item.fat || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const addFood = (food) => {
    setMeals(prev => ({
      ...prev,
      [activeMeal]: [...prev[activeMeal], { ...food }],
    }));
    toast.success(`Added ${food.name} to ${activeMeal}`);
  };

  const removeFood = (mealType, index) => {
    setMeals(prev => ({
      ...prev,
      [mealType]: prev[mealType].filter((_, i) => i !== index),
    }));
  };

  const mealCalories = (mealType) =>
    meals[mealType].reduce((s, f) => s + (f.calories || 0), 0);

  const filteredFoods = SAMPLE_FOODS.filter(f =>
    f.name.toLowerCase().includes(foodSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Nutrition</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Log Food
        </button>
      </div>

      {/* Daily Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calorie Ring + Macros */}
        <div className="card lg:col-span-1">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-4">Today's Macros</h2>
          {loading ? (
            <Skeleton className="h-32 rounded-xl" />
          ) : (
            <>
              <MacroDonut
                protein={Math.round(totals.protein)}
                carbs={Math.round(totals.carbs)}
                fat={Math.round(totals.fat)}
                goal={DAILY_GOALS}
              />
              <div className="mt-5">
                <CalorieBar consumed={Math.round(totals.calories)} goal={DAILY_GOALS.calories} />
              </div>
            </>
          )}
        </div>

        {/* Macro Progress Bars */}
        <div className="card lg:col-span-1 space-y-5">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white">Daily Goals</h2>
          {[
            { label: 'Protein', value: totals.protein, goal: DAILY_GOALS.protein, color: 'bg-orange-500', unit: 'g' },
            { label: 'Carbs', value: totals.carbs, goal: DAILY_GOALS.carbs, color: 'bg-blue-500', unit: 'g' },
            { label: 'Fat', value: totals.fat, goal: DAILY_GOALS.fat, color: 'bg-purple-500', unit: 'g' },
          ].map(macro => (
            <div key={macro.label}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{macro.label}</span>
                <span className="text-slate-500">
                  <span className="font-bold text-slate-800 dark:text-white">{Math.round(macro.value)}</span>
                  /{macro.goal}{macro.unit}
                </span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((macro.value / macro.goal) * 100, 100)}%` }}
                  transition={{ duration: 1, delay: 0.2 }}
                  className={`h-full ${macro.color} rounded-full`}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Water Tracker */}
        <div className="card">
          <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-4">Water Intake</h2>
          <div className="flex justify-center mb-4">
            <div className="relative w-24 h-32 bg-blue-500/10 rounded-2xl border-2 border-blue-500/30 overflow-hidden">
              <motion.div
                className="absolute bottom-0 left-0 right-0 bg-blue-500/30"
                animate={{ height: `${(water / 8) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Droplets size={24} className="text-blue-500 mb-1" />
                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{water}</span>
                <span className="text-xs text-blue-400">/ 8 glasses</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setWater(w => Math.max(0, w - 1))}
              className="w-10 h-10 rounded-full border-2 border-blue-500/30 text-blue-500 hover:bg-blue-500 hover:text-white transition-all font-bold text-lg"
            >−</button>
            <span className="text-slate-600 dark:text-slate-400 text-sm font-medium">Adjust</span>
            <button
              onClick={() => setWater(w => Math.min(8, w + 1))}
              className="w-10 h-10 rounded-full border-2 border-blue-500/30 text-blue-500 hover:bg-blue-500 hover:text-white transition-all font-bold text-lg"
            >+</button>
          </div>
          <div className="grid grid-cols-8 gap-1 mt-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                onClick={() => setWater(i + 1)}
                className={`h-2 rounded-full cursor-pointer transition-colors ${
                  i < water ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Meals */}
      <div className="space-y-4">
        <h2 className="font-bold text-xl text-slate-900 dark:text-white">Meal Log</h2>
        {MEAL_TYPES.map(mealType => (
          <motion.div key={mealType} layout className="card overflow-hidden">
            {/* Meal Header */}
            <button
              onClick={() => setExpandedMeal(expandedMeal === mealType ? null : mealType)}
              className="w-full flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{MEAL_ICONS[mealType]}</span>
                <div className="text-left">
                  <h3 className="font-bold text-slate-900 dark:text-white capitalize">{mealType}</h3>
                  <p className="text-xs text-slate-500">{meals[mealType].length} items • {mealCalories(mealType)} kcal</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={mealCalories(mealType) > 0 ? 'brand' : 'muted'}>
                  {mealCalories(mealType)} kcal
                </Badge>
                {expandedMeal === mealType
                  ? <ChevronUp size={18} className="text-slate-400" />
                  : <ChevronDown size={18} className="text-slate-400" />
                }
              </div>
            </button>

            {/* Meal Items */}
            <AnimatePresence>
              {expandedMeal === mealType && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
                    {meals[mealType].length === 0 ? (
                      <p className="text-center text-slate-400 text-sm py-4">
                        No food logged yet.{' '}
                        <button onClick={() => { setActiveMeal(mealType); setModalOpen(true); }} className="text-orange-500 font-semibold">
                          Add food →
                        </button>
                      </p>
                    ) : (
                      <>
                        {/* Column headers */}
                        <div className="grid grid-cols-5 gap-2 px-2 text-xs font-bold text-slate-400 uppercase tracking-wide">
                          <span className="col-span-2">Food</span>
                          <span className="text-center">Protein</span>
                          <span className="text-center">Carbs</span>
                          <span className="text-center">Kcal</span>
                        </div>
                        {meals[mealType].map((food, i) => (
                          <div key={i} className="grid grid-cols-5 gap-2 items-center px-2 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 group">
                            <div className="col-span-2">
                              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{food.name}</p>
                              <p className="text-xs text-slate-400">{food.quantity}</p>
                            </div>
                            <span className="text-center text-xs font-semibold text-orange-500">{food.protein}g</span>
                            <span className="text-center text-xs font-semibold text-blue-500">{food.carbs}g</span>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{food.calories}</span>
                              <button
                                onClick={() => removeFood(mealType, i)}
                                className="opacity-0 group-hover:opacity-100 p-1 rounded text-red-400 hover:text-red-500 transition-all"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                        <button
                          onClick={() => { setActiveMeal(mealType); setModalOpen(true); }}
                          className="w-full text-sm text-orange-500 font-semibold py-2 hover:bg-orange-500/5 rounded-lg transition-colors mt-1"
                        >
                          + Add more food
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Add Food Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Log Food — ${activeMeal}`} size="md">
        <div className="space-y-4">
          {/* Meal type selector */}
          <div className="flex gap-2 flex-wrap">
            {MEAL_TYPES.map(m => (
              <button
                key={m}
                onClick={() => setActiveMeal(m)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                  activeMeal === m
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {MEAL_ICONS[m]} {m}
              </button>
            ))}
          </div>

          <input
            value={foodSearch}
            onChange={e => setFoodSearch(e.target.value)}
            placeholder="Search foods..."
            className="input-field"
          />

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filteredFoods.map((food, i) => (
              <motion.div
                key={i}
                whileHover={{ x: 3 }}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:border-orange-500/30 border border-transparent cursor-pointer"
                onClick={() => addFood(food)}
              >
                <div>
                  <p className="font-semibold text-sm text-slate-800 dark:text-white">{food.name}</p>
                  <p className="text-xs text-slate-400">{food.quantity} • P:{food.protein}g C:{food.carbs}g F:{food.fat}g</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-orange-500">{food.calories} kcal</span>
                  <div className="w-7 h-7 rounded-full bg-orange-500/10 flex items-center justify-center">
                    <Plus size={14} className="text-orange-500" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
