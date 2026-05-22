import { motion } from 'framer-motion';
import { useState } from 'react';

export const TextInput = ({
  label,
  placeholder,
  value,
  onChange,
  error,
  disabled,
  icon: Icon,
  type = 'text',
  ...props
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-semibold text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <motion.input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          className={`input-field ${Icon ? 'pl-12' : ''} ${error ? 'ring-2 ring-red-500/50 border-red-500/50' : ''}`}
          {...props}
        />
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

export const PasswordInput = ({
  label,
  placeholder,
  value,
  onChange,
  error,
  disabled,
  showToggle = true,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-semibold text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`input-field pr-12 ${error ? 'ring-2 ring-red-500/50 border-red-500/50' : ''}`}
          {...props}
        />
        {showToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showPassword ? '👁️' : '👁️‍🗨️'}
          </button>
        )}
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

export const SelectInput = ({
  label,
  placeholder,
  value,
  onChange,
  options,
  error,
  disabled,
  ...props
}) => (
  <div className="space-y-2">
    {label && (
      <label className="block text-sm font-semibold text-slate-300">
        {label}
      </label>
    )}
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`input-field ${error ? 'ring-2 ring-red-500/50 border-red-500/50' : ''}`}
      {...props}
    >
      <option value="">{placeholder}</option>
      {options?.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    {error && (
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm text-red-400"
      >
        {error}
      </motion.p>
    )}
  </div>
);

export const TextArea = ({
  label,
  placeholder,
  value,
  onChange,
  error,
  disabled,
  rows = 4,
  ...props
}) => (
  <div className="space-y-2">
    {label && (
      <label className="block text-sm font-semibold text-slate-300">
        {label}
      </label>
    )}
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      rows={rows}
      className={`input-field resize-none ${error ? 'ring-2 ring-red-500/50 border-red-500/50' : ''}`}
      {...props}
    />
    {error && (
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm text-red-400"
      >
        {error}
      </motion.p>
    )}
  </div>
);
