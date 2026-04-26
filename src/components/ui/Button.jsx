import { motion } from 'framer-motion';

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200',
  outline: 'border border-slate-300 dark:border-slate-700 hover:border-orange-500 text-slate-700 dark:text-slate-300 font-semibold px-6 py-3 rounded-xl transition-all duration-200'
};

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3',
  lg: 'px-8 py-4 text-lg'
};

export default function Button({
  children, variant = 'primary', size = 'md',
  loading = false, disabled = false, icon,
  className = '', onClick, type = 'button', fullWidth = false
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileTap={{ scale: 0.97 }}
      className={`
        ${variants[variant]} ${size !== 'md' ? sizes[size] : ''}
        ${fullWidth ? 'w-full' : ''}
        ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}
        inline-flex items-center justify-center gap-2 relative
        ${className}
      `}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : icon}
      {children}
    </motion.button>
  );
}
