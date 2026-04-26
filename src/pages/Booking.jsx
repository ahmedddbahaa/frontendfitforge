import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, CheckCircle, XCircle, Plus, User } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { bookingService, trainerService } from '../services/workoutService';
import { Modal, Badge, Skeleton } from '../components/ui/index.jsx';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: 'warning',
  confirmed: 'success',
  cancelled: 'muted',
  completed: 'info',
};

const STATUS_ICONS = {
  pending: Clock,
  confirmed: CheckCircle,
  cancelled: XCircle,
  completed: CheckCircle,
};

const TIME_SLOTS = ['6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'];

const SAMPLE_BOOKINGS = [
  {
    _id: 'b1', status: 'confirmed',
    date: new Date(Date.now() + 86400000 * 2).toISOString(),
    time: '9:00 AM', duration: 60, type: 'personal', price: 85,
    trainer: { name: 'Marcus Steel', specializations: ['Strength Training'] }
  },
  {
    _id: 'b2', status: 'pending',
    date: new Date(Date.now() + 86400000 * 5).toISOString(),
    time: '6:00 PM', duration: 60, type: 'personal', price: 75,
    trainer: { name: 'Sofia Rodriguez', specializations: ['HIIT', 'Yoga'] }
  },
  {
    _id: 'b3', status: 'completed',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    time: '7:00 AM', duration: 60, type: 'personal', price: 70,
    trainer: { name: 'Jordan Kim', specializations: ['Cardio'] }
  },
];

const SAMPLE_TRAINERS = [
  { _id: 't1', name: 'Marcus Steel', specializations: ['Strength', 'Powerlifting'], pricePerSession: 85 },
  { _id: 't2', name: 'Sofia Rodriguez', specializations: ['HIIT', 'Yoga'], pricePerSession: 75 },
  { _id: 't3', name: 'Jordan Kim', specializations: ['Cardio', 'Endurance'], pricePerSession: 70 },
  { _id: 't4', name: 'Aisha Bennett', specializations: ['Functional', 'Pilates'], pricePerSession: 95 },
];

export default function Bookings() {
  const location = useLocation();
  const preSelectedTrainer = location.state?.trainer;

  const [bookings, setBookings] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(!!preSelectedTrainer);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    trainer: preSelectedTrainer?._id || '',
    date: '',
    time: '',
    type: 'personal',
    notes: '',
  });
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [bRes, tRes] = await Promise.all([bookingService.getAll(), trainerService.getAll()]);
        setBookings(bRes.data.length > 0 ? bRes.data : SAMPLE_BOOKINGS);
        setTrainers(tRes.data.length > 0 ? tRes.data : SAMPLE_TRAINERS);
      } catch {
        setBookings(SAMPLE_BOOKINGS);
        setTrainers(SAMPLE_TRAINERS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!form.trainer || !form.date || !form.time) {
      return toast.error('Please fill all required fields');
    }
    setSaving(true);
    try {
      const selectedTrainer = trainers.find(t => t._id === form.trainer);
      const { data } = await bookingService.create({ ...form, price: selectedTrainer?.pricePerSession });
      setBookings(prev => [data, ...prev]);
      setModalOpen(false);
      toast.success('Session booked! 🎉');
    } catch {
      // Optimistic for demo
      const selectedTrainer = trainers.find(t => t._id === form.trainer) || SAMPLE_TRAINERS[0];
      const newBooking = {
        _id: `b${Date.now()}`,
        ...form,
        status: 'pending',
        price: selectedTrainer.pricePerSession,
        trainer: selectedTrainer,
      };
      setBookings(prev => [newBooking, ...prev]);
      setModalOpen(false);
      toast.success('Session booked! 🎉');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      await bookingService.cancel(id);
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking cancelled');
    } catch {
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking cancelled');
    }
  };

  const upcoming = bookings.filter(b => b.status !== 'completed' && b.status !== 'cancelled');
  const past = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

  const displayed = activeTab === 'upcoming' ? upcoming : past;

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Bookings</h1>
          <p className="text-slate-500 mt-1 text-sm">{upcoming.length} upcoming sessions</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Book Session
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Upcoming', value: upcoming.length, color: 'text-orange-500' },
          { label: 'Completed', value: past.filter(b => b.status === 'completed').length, color: 'text-emerald-500' },
          { label: 'Total Spent', value: `$${bookings.filter(b => b.status === 'completed').reduce((s, b) => s + (b.price || 0), 0)}`, color: 'text-blue-500' },
        ].map((s, i) => (
          <div key={i} className="card text-center py-5">
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-1 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {['upcoming', 'past'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
              activeTab === tab
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab} ({tab === 'upcoming' ? upcoming.length : past.length})
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card"><Skeleton className="h-20 rounded-xl" /></div>
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="card text-center py-16">
          <Calendar size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300">
            {activeTab === 'upcoming' ? 'No upcoming sessions' : 'No past sessions'}
          </h3>
          <p className="text-slate-400 text-sm mt-1 mb-5">
            {activeTab === 'upcoming' ? 'Book a session with one of our expert trainers' : 'Your completed sessions will appear here'}
          </p>
          {activeTab === 'upcoming' && (
            <button onClick={() => setModalOpen(true)} className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} /> Book Session
            </button>
          )}
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-4">
            {displayed.map((booking, i) => {
              const StatusIcon = STATUS_ICONS[booking.status] || Clock;
              return (
                <motion.div
                  key={booking._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card hover:border-orange-400/20 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Trainer Avatar */}
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {booking.trainer?.name?.split(' ').map(n => n[0]).join('') || 'T'}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-bold text-slate-900 dark:text-white">{booking.trainer?.name || 'Trainer'}</h3>
                        <Badge variant={STATUS_COLORS[booking.status] || 'muted'}>
                          <StatusIcon size={10} />
                          {booking.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-orange-400" />
                          {formatDate(booking.date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={13} className="text-blue-400" />
                          {booking.time} • {booking.duration || 60} min
                        </span>
                        <span className="capitalize text-xs font-semibold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                          {booking.type}
                        </span>
                      </div>
                      {booking.trainer?.specializations?.length > 0 && (
                        <div className="flex gap-1 mt-2">
                          {booking.trainer.specializations.slice(0, 2).map((s, j) => (
                            <span key={j} className="text-xs text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full font-medium">{s}</span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Price + Action */}
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end shrink-0">
                      <span className="text-xl font-black text-orange-500">${booking.price || '—'}</span>
                      {booking.status === 'pending' || booking.status === 'confirmed' ? (
                        <button
                          onClick={() => handleCancel(booking._id)}
                          className="text-xs text-red-400 hover:text-red-500 font-semibold px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                        >
                          Cancel
                        </button>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}

      {/* Book Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Book a Training Session" size="md">
        <form onSubmit={handleBook} className="space-y-5">
          {/* Trainer Select */}
          <div>
            <label className="label">Select Trainer *</label>
            <select
              value={form.trainer}
              onChange={e => setForm(f => ({ ...f, trainer: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Choose a trainer...</option>
              {trainers.map(t => (
                <option key={t._id} value={t._id}>
                  {t.name} — ${t.pricePerSession}/session
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="label">Date *</label>
            <input
              type="date"
              min={minDate}
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          {/* Time Slots */}
          <div>
            <label className="label">Time Slot *</label>
            <div className="grid grid-cols-4 gap-2">
              {TIME_SLOTS.map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, time: slot }))}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    form.time === slot
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-orange-500/10 hover:text-orange-500'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Session Type */}
          <div>
            <label className="label">Session Type</label>
            <div className="flex gap-3">
              {['personal', 'group', 'online'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type }))}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold capitalize transition-all ${
                    form.type === type
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes (optional)</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Any specific goals or areas to focus on?"
              rows={2}
              className="input-field resize-none"
            />
          </div>

          {/* Price preview */}
          {form.trainer && (
            <div className="flex items-center justify-between p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Session cost</span>
              <span className="text-xl font-black text-orange-500">
                ${trainers.find(t => t._id === form.trainer)?.pricePerSession || '—'}
              </span>
            </div>
          )}

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
