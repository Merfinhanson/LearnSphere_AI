import { motion } from 'framer-motion';

/**
 * Premium Input Component
 * Clean and modern with glass morphism design
 */
const Input = ({ 
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  className = '',
  ...props 
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider">
          {label}
        </label>
      )}
      <motion.input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        whileFocus={{ scale: 1.01 }}
        className={`
          w-full p-3 rounded-xl
          bg-white/5 border border-white/10
          text-white placeholder:text-slate-400
          focus:outline-none focus:ring-2 focus:ring-indigo-500
          transition-all duration-200
          ${error ? 'border-red-500 focus:ring-red-500' : ''}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}
    </div>
  );
};

export default Input;
