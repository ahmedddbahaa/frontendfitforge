import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Award, ChevronRight, Search, Filter } from 'lucide-react';
import { trainerService } from '../services/workoutService';
import { useNavigate } from 'react-router-dom';
import { Badge, CardSkeleton } from '../components/ui/index.jsx';

const SAMPLE_TRAINERS = [
  {
    _id: 't1',
    name: 'Marcus Steel',
    specializations: ['Strength Training', 'Powerlifting', 'Body Composition'],
    experience: 8,
    bio: 'Former competitive powerlifter with 8 years of coaching. Specializes in strength building and athletic performance.',
    avatar: '',
    rating: 4.9, reviewCount: 127, pricePerSession: 85,
    certifications: ['NASM-CPT', 'CSCS'],
  },
  {
    _id: 't2',
    name: 'Sofia Rodriguez',
    specializations: ['HIIT', 'Yoga', 'Weight Loss', 'Nutrition'],
    experience: 6,
    bio: 'Holistic fitness coach passionate about transforming lives through mindful movement and nutrition.',
    avatar: '',
    rating: 4.8, reviewCount: 94, pricePerSession: 75,
    certifications: ['ACE-CPT', 'Precision Nutrition L1'],
  },
  {
    _id: 't3',
    name: 'Jordan Kim',
    specializations: ['Cardio', 'Endurance', 'Marathon Training'],
    experience: 5,
    bio: 'Endurance sports specialist and marathon runner. Helps clients crush their race-day goals.',
    avatar: '',
    rating: 4.7, reviewCount: 68, pricePerSession: 70,
    certifications: ['ISSA-CPT', 'USATF Level 1'],
  },
  {
    _id: 't4',
    name: 'Aisha Bennett',
    specializations: ['Functional Training', 'Rehabilitation', 'Pilates', 'Mobility'],
    experience: 10,
    bio: 'Sports rehab specialist with a decade of experience. From injury recovery to peak performance.',
    avatar: '',
    rating: 5.0, reviewCount: 203, pricePerSession: 95,
    certifications: ['NASM-CES', 'STOTT Pilates'],
  },
];

const SPEC_COLORS = [
  'bg-orange-500/10 text-orange-500',
  'bg-blue-500/10 text-blue-500',
  'bg-purple-500/10 text-purple-500',
  'bg-emerald-500/10 text-emerald-500',
  'bg-red-500/10 text-red-500',
];

const getInitialsAvatar = (name) => {
  const colors = ['from-orange-400 to-rose-500', 'from-blue-400 to-indigo-500', 'from-emerald-400 to-teal-500', 'from-purple-400 to-pink-500'];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
};

function TrainerCard({ trainer, onBook }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className="card hover:border-orange-400/30 hover:shadow-lg hover:shadow-orange-500/5 transition-all group"
    >
      {/* Avatar + Name */}
      <div className="flex items-start gap-4 mb-4">
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${getInitialsAvatar(trainer.name)} flex items-center justify-center text-white font-bold text-xl shrink-0`}>
          {trainer.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">{trainer.name}</h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={12} className={i < Math.round(trainer.rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'} />
              ))}
            </div>
            <span className="text-xs font-bold text-amber-500">{trainer.rating}</span>
            <span className="text-xs text-slate-400">({trainer.reviewCount} reviews)</span>
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Clock size={11} />{trainer.experience} yrs exp</span>
            <span className="flex items-center gap-1"><Award size={11} />{trainer.certifications?.[0]}</span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xl font-black text-orange-500">${trainer.pricePerSession}</p>
          <p className="text-xs text-slate-400">per session</p>
        </div>
      </div>

      {/* Bio */}
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4 line-clamp-2">
        {trainer.bio}
      </p>

      {/* Specializations */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {trainer.specializations.map((spec, i) => (
          <span key={i} className={`text-xs font-bold px-2.5 py-1 rounded-full ${SPEC_COLORS[i % SPEC_COLORS.length]}`}>
            {spec}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => onBook(trainer)}
          className="flex-1 btn-primary py-2.5 text-sm"
        >
          Book Session
        </motion.button>
        <button
          onClick={() => setExpanded(!expanded)}
          className="px-4 py-2.5 btn-secondary text-sm"
        >
          {expanded ? 'Less' : 'More'}
        </button>
      </div>

      {/* Expanded certifications */}
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700"
        >
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Certifications</p>
          <div className="flex flex-wrap gap-2">
            {trainer.certifications?.map((cert, i) => (
              <Badge key={i} variant="info">{cert}</Badge>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSpec, setFilterSpec] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await trainerService.getAll();
        setTrainers(data.length > 0 ? data : SAMPLE_TRAINERS);
      } catch {
        setTrainers(SAMPLE_TRAINERS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const allSpecs = ['all', ...new Set(trainers.flatMap(t => t.specializations || []))];

  const filtered = trainers.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.specializations?.some(s => s.toLowerCase().includes(search.toLowerCase()));
    const matchSpec = filterSpec === 'all' || t.specializations?.includes(filterSpec);
    return matchSearch && matchSpec;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Find a Trainer</h1>
        <p className="text-slate-500 mt-1 text-sm">Book 1-on-1 sessions with certified fitness professionals</p>
      </div>

      {/* Search + Filter */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or specialization..."
            className="input-field pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {allSpecs.slice(0, 8).map(spec => (
            <button
              key={spec}
              onClick={() => setFilterSpec(spec)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                filterSpec === spec
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-orange-500/10 hover:text-orange-500'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Certified Trainers', value: trainers.length },
          { label: 'Avg Rating', value: '4.8 ⭐' },
          { label: 'Sessions Completed', value: '12,400+' },
        ].map((s, i) => (
          <div key={i} className="card text-center py-4">
            <p className="text-2xl font-black text-orange-500">{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Trainer Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map(trainer => (
            <TrainerCard
              key={trainer._id}
              trainer={trainer}
              onBook={(t) => navigate('/bookings', { state: { trainer: t } })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
