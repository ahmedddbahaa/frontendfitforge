import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, TrendingUp, Users, Calendar, ChevronRight, Star, Play, Check } from 'lucide-react';

const features = [
  { icon: Zap, title: 'Smart Workouts', desc: 'AI-powered workout plans tailored to your goals and fitness level.' },
  { icon: TrendingUp, title: 'Progress Analytics', desc: 'Track every rep, every calorie, every milestone with detailed charts.' },
  { icon: Users, title: 'Expert Trainers', desc: 'Book sessions with certified trainers specialized in your goals.' },
  { icon: Calendar, title: 'Nutrition Tracking', desc: 'Log meals, track macros, and hit your daily nutritional targets.' },
];

const plans = [
  {
    name: 'Free', price: 0, period: 'forever',
    features: ['3 Workout Plans', 'Basic Progress Tracking', 'Nutrition Logger', 'Community Access'],
    cta: 'Start Free',
    highlighted: false
  },
  {
    name: 'Premium', price: 29, period: 'month',
    features: ['Unlimited Workouts', 'Advanced Analytics', '5 Trainer Sessions/mo', 'Custom Meal Plans', 'Priority Support', 'All Features'],
    cta: 'Go Premium',
    highlighted: true
  },
  {
    name: 'Basic', price: 9, period: 'month',
    features: ['10 Workout Plans', 'Progress Charts', '1 Trainer Session/mo', 'Nutrition Tracking'],
    cta: 'Get Started',
    highlighted: false
  },
];

const stats = [
  { value: '50K+', label: 'Active Members' },
  { value: '200+', label: 'Expert Trainers' },
  { value: '1M+', label: 'Workouts Logged' },
  { value: '98%', label: 'Success Rate' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6 } })
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#050d1a] text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-[#050d1a]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <Zap size={16} className="text-white" fill="white" />
            </div>
            <span className="font-display text-2xl tracking-widest">FITFORGE</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#trainers" className="hover:text-white transition-colors">Trainers</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary text-sm px-5 py-2.5">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-orange-500/10 rounded-full blur-3xl" />
          <div className="absolute top-40 left-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial="hidden" animate="visible" custom={0} variants={fadeUp}
              className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm font-semibold px-4 py-2 rounded-full mb-8"
            >
              <Zap size={14} fill="currentColor" /> The #1 Fitness Platform for Serious Athletes
            </motion.div>

            <motion.h1
              initial="hidden" animate="visible" custom={1} variants={fadeUp}
              className="font-display text-7xl md:text-9xl tracking-widest leading-none mb-6"
            >
              FORGE YOUR
              <span className="block text-gradient">BEST BODY</span>
            </motion.h1>

            <motion.p
              initial="hidden" animate="visible" custom={2} variants={fadeUp}
              className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Track workouts, monitor nutrition, book elite trainers, and analyze your progress — all in one premium platform built for champions.
            </motion.p>

            <motion.div
              initial="hidden" animate="visible" custom={3} variants={fadeUp}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
                Start Your Journey <ChevronRight size={18} />
              </Link>
              <button className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors group">
                <div className="w-12 h-12 rounded-full border border-slate-600 group-hover:border-orange-500 flex items-center justify-center transition-colors">
                  <Play size={16} fill="currentColor" className="ml-0.5 text-orange-500" />
                </div>
                <span className="font-medium">Watch Demo</span>
              </button>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto"
          >
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="font-display text-4xl text-gradient">{s.value}</div>
                <div className="text-sm text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="font-display text-5xl tracking-widest mb-4">EVERYTHING YOU NEED</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              One platform. Infinite potential. Tools used by professional athletes worldwide.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={i}
                initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i} variants={fadeUp}
                whileHover={{ y: -4 }}
                className="p-6 bg-white/3 border border-white/8 rounded-2xl hover:border-orange-500/30 transition-all group"
              >
                <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-orange-500/20 transition-colors">
                  <Icon size={22} className="text-orange-400" />
                </div>
                <h3 className="font-bold text-lg mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6 bg-white/2">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="font-display text-5xl tracking-widest mb-4">SIMPLE PRICING</h2>
            <p className="text-slate-400">No hidden fees. Cancel anytime.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, i) => (
              <motion.div
                key={i}
                initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i} variants={fadeUp}
                className={`relative p-8 rounded-2xl border ${
                  plan.highlighted
                    ? 'bg-orange-500 border-orange-400 shadow-2xl shadow-orange-500/30 scale-105'
                    : 'bg-white/3 border-white/10 hover:border-white/20'
                } transition-all`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white text-orange-500 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
                    Most Popular
                  </div>
                )}
                <h3 className={`font-display text-2xl tracking-widest mb-2 ${plan.highlighted ? 'text-white' : ''}`}>
                  {plan.name}
                </h3>
                <div className="mb-6">
                  <span className={`text-4xl font-black ${plan.highlighted ? 'text-white' : ''}`}>
                    ${plan.price}
                  </span>
                  <span className={`text-sm ml-1 ${plan.highlighted ? 'text-orange-100' : 'text-slate-400'}`}>
                    /{plan.period}
                  </span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className={`flex items-center gap-2 text-sm ${plan.highlighted ? 'text-orange-100' : 'text-slate-400'}`}>
                      <Check size={14} className={plan.highlighted ? 'text-white' : 'text-orange-500'} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`block text-center py-3 rounded-xl font-bold transition-all ${
                    plan.highlighted
                      ? 'bg-white text-orange-500 hover:bg-orange-50'
                      : 'bg-orange-500/10 text-orange-400 hover:bg-orange-500 hover:text-white border border-orange-500/30'
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="font-display text-6xl tracking-widest mb-6">READY TO FORGE?</h2>
            <p className="text-slate-400 text-lg mb-10">Join 50,000+ athletes transforming their bodies with FitForge.</p>
            <Link to="/register" className="btn-primary text-lg px-10 py-5 inline-flex items-center gap-2">
              Start Free Today <ChevronRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6 text-center text-slate-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center">
            <Zap size={12} fill="white" className="text-white" />
          </div>
          <span className="font-display text-lg tracking-widest text-white">FITFORGE</span>
        </div>
        <p>© 2025 FitForge. All rights reserved. Built for champions.</p>
      </footer>
    </div>
  );
}
