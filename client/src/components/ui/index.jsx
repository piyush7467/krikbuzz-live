import React from 'react';
import { AlertCircle, Loader2, Radio, RefreshCw, WifiOff } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070D19] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:bg-emerald-600',
    secondary:
      'bg-[#142038] text-slate-100 hover:bg-[#192844] border border-slate-700/60',
    ghost: 'bg-transparent text-slate-300 hover:text-white hover:bg-slate-800/60',
    danger: 'bg-red-500/15 text-red-300 hover:bg-red-500/25 border border-red-500/30',
  };

  const sizes = {
    sm: 'min-h-[36px] px-3 text-xs rounded-lg',
    md: 'min-h-[44px] px-4 text-sm rounded-lg',
    lg: 'min-h-[48px] px-5 text-sm rounded-lg',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, id, error, helperText, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-slate-300">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`min-h-[44px] w-full rounded-lg bg-[#09101E] border px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70 transition-colors ${
          error ? 'border-red-500/70' : 'border-slate-700/70 focus:border-emerald-500/70'
        } ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-400" role="alert">
          {error}
        </p>
      )}
      {!error && helperText && <p className="text-xs text-slate-400">{helperText}</p>}
    </div>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-slate-800/90 text-slate-300 border-slate-700/60',
    live: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    teal: 'bg-teal-500/15 text-teal-300 border-teal-500/35',
    warning: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    danger: 'bg-red-500/15 text-red-300 border-red-500/35',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function ConnectionPill({ status }) {
  if (status === 'live') {
    return (
      <Badge tone="live" aria-live="polite">
        <Radio className="w-3 h-3" aria-hidden="true" />
        <span>Live</span>
      </Badge>
    );
  }
  if (status === 'reconnecting') {
    return (
      <Badge tone="warning" aria-live="polite">
        <RefreshCw className="w-3 h-3 animate-spin" aria-hidden="true" />
        <span>Reconnecting</span>
      </Badge>
    );
  }
  return (
    <Badge tone="danger" aria-live="polite">
      <WifiOff className="w-3 h-3" aria-hidden="true" />
      <span>Offline</span>
    </Badge>
  );
}

export function TeamCrest({ code = 'TM', accent = 'emerald' }) {
  const initials = code.slice(0, 3).toUpperCase();
  const ring =
    accent === 'emerald'
      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
      : 'bg-sky-500/15 border-sky-500/40 text-sky-300';

  return (
    <div
      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border flex items-center justify-center font-bold text-xs tracking-wider shrink-0 ${ring}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8 text-slate-400" role="status">
      <Loader2 className="w-5 h-5 animate-spin text-emerald-400" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-800/70 ${className}`} aria-hidden="true" />;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      {Icon && (
        <div className="w-10 h-10 rounded-full bg-slate-800/70 flex items-center justify-center text-slate-400 mb-3">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
      {description && <p className="text-xs text-slate-400 mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center py-8 px-4 rounded-xl bg-red-500/5 border border-red-500/20"
      role="alert"
    >
      <AlertCircle className="w-6 h-6 text-red-400 mb-2" aria-hidden="true" />
      <p className="text-sm text-red-200">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-3">
          Try again
        </Button>
      )}
    </div>
  );
}
