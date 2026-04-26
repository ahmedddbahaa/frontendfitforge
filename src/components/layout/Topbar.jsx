import { Sun, Moon, Bell, Search, Menu } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { useState } from 'react';

export default function Topbar({ collapsed }) {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [searchFocused, setSearchFocused] = useState(false);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header
      className="fixed top-0 right-0 h-[72px] bg-white/80 dark:bg-[#050d1a]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 z-30 flex items-center justify-between px-6 transition-all duration-300"
      style={{ left: collapsed ? 72 : 260 }}
    >
      {/* Greeting */}
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{greeting()},</p>
        <p className="font-bold text-slate-900 dark:text-white leading-tight">{user?.name?.split(' ')[0]} 💪</p>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <motion.div
          animate={{ width: searchFocused ? 240 : 36 }}
          className="relative hidden sm:block overflow-hidden"
        >
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
          <input
            type="text"
            placeholder="Search workouts, trainers..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-8 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-orange-500/50 rounded-xl outline-none text-slate-800 dark:text-slate-200 placeholder-slate-400 transition-all"
          />
        </motion.div>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <Bell size={18} className="text-slate-500 dark:text-slate-400" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full"></span>
        </button>

        {/* Theme toggle */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isDark
            ? <Sun size={18} className="text-amber-400" />
            : <Moon size={18} className="text-slate-500" />
          }
        </motion.button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm cursor-pointer">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
