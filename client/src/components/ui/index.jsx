import React from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, Radio, RefreshCw, WifiOff } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const sizes = {
    sm: 'min-h-[36px] px-3 text-xs rounded-[var(--radius-sm)]',
    md: 'min-h-[44px] px-4 text-sm rounded-[var(--radius-sm)]',
    lg: 'min-h-[48px] px-5 text-sm rounded-[var(--radius-md)]',
  };

  const stylesByVariant = {
    primary: {
      backgroundColor: 'var(--color-primary)',
      color: 'var(--color-text-inverse)',
      border: '1px solid var(--color-primary)',
    },
    secondary: {
      backgroundColor: 'var(--color-surface)',
      color: 'var(--color-text-primary)',
      border: '1px solid var(--color-border-strong)',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--color-text-secondary)',
      border: '1px solid transparent',
    },
    danger: {
      backgroundColor: 'var(--color-danger-bg)',
      color: 'var(--color-danger)',
      border: '1px solid rgba(198, 83, 83, 0.35)',
    },
  };

  return (
    <button
      type={type}
      disabled={disabled}
      style={stylesByVariant[variant]}
      className={`kb-focus inline-flex items-center justify-center gap-2 font-semibold transition-opacity duration-150 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${sizes[size]} ${className}`}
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
        <label
          htmlFor={id}
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {label}
        </label>
      )}
      <input
        id={id}
        style={{
          backgroundColor: 'var(--color-surface)',
          color: 'var(--color-text-primary)',
          borderColor: error ? 'var(--color-danger)' : 'var(--color-border-strong)',
          borderRadius: 'var(--radius-sm)',
        }}
        className={`kb-focus min-h-[44px] w-full border px-3.5 py-2.5 text-sm transition-colors ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && (
        <p className="text-xs font-medium" style={{ color: 'var(--color-danger)' }} role="alert">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          {helperText}
        </p>
      )}
    </div>
  );
}

export function Select({ label, id, children, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {label}
        </label>
      )}
      <select
        id={id}
        style={{
          backgroundColor: 'var(--color-surface)',
          color: 'var(--color-text-primary)',
          borderColor: 'var(--color-border-strong)',
          borderRadius: 'var(--radius-sm)',
        }}
        className={`kb-focus min-h-[40px] w-full border px-3 text-sm ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Card({ children, className = '', ...props }) {
  return (
    <div className={`kb-card ${className}`} {...props}>
      {children}
    </div>
  );
}

export function Tabs({ tabs, activeTab, onChange, ariaLabel = 'Tabs' }) {
  return (
    <div
      className="flex items-center gap-1 overflow-x-auto"
      role="tablist"
      aria-label={ariaLabel}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            style={{
              color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              borderColor: isActive ? 'var(--color-primary)' : 'transparent',
            }}
            className="kb-focus min-h-[42px] px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: {
      backgroundColor: 'var(--color-surface-secondary)',
      color: 'var(--color-text-secondary)',
      borderColor: 'var(--color-border)',
    },
    live: {
      backgroundColor: 'var(--color-accent)',
      color: 'var(--color-primary)',
      borderColor: 'rgba(23, 107, 69, 0.25)',
    },
    teal: {
      backgroundColor: 'var(--color-teal-bg)',
      color: 'var(--color-teal)',
      borderColor: 'rgba(29, 122, 116, 0.25)',
    },
    warning: {
      backgroundColor: 'var(--color-warning-bg)',
      color: 'var(--color-warning)',
      borderColor: 'rgba(185, 130, 50, 0.3)',
    },
    danger: {
      backgroundColor: 'var(--color-danger-bg)',
      color: 'var(--color-danger)',
      borderColor: 'rgba(198, 83, 83, 0.3)',
    },
  };

  return (
    <span
      style={tones[tone]}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${className}`}
    >
      {children}
    </span>
  );
}

export function Alert({ tone = 'info', children, className = '' }) {
  const config = {
    info: {
      bg: 'var(--color-surface-secondary)',
      color: 'var(--color-text-primary)',
      border: 'var(--color-border)',
      Icon: Info,
    },
    success: {
      bg: 'var(--color-success-bg)',
      color: 'var(--color-success)',
      border: 'rgba(39, 134, 83, 0.3)',
      Icon: CheckCircle2,
    },
    error: {
      bg: 'var(--color-danger-bg)',
      color: 'var(--color-danger)',
      border: 'rgba(198, 83, 83, 0.3)',
      Icon: AlertCircle,
    },
  }[tone];

  const IconComponent = config.Icon;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      style={{
        backgroundColor: config.bg,
        color: config.color,
        borderColor: config.border,
        borderRadius: 'var(--radius-sm)',
      }}
      className={`flex items-start gap-2.5 px-3.5 py-2.5 border text-xs sm:text-sm font-medium ${className}`}
    >
      <IconComponent className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>{children}</span>
    </div>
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

export function TeamCrest({ code = 'TM', flag = '' }) {
  const initials = code.slice(0, 3).toUpperCase();
  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface-secondary)',
        borderColor: 'var(--color-border-strong)',
        color: 'var(--color-primary)',
      }}
      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center font-bold text-xs tracking-wider shrink-0"
      aria-hidden="true"
    >
      {flag ? <span className="text-lg leading-none">{flag}</span> : initials}
    </div>
  );
}

export function ScoreIndicator({ runs, wickets, overs }) {
  return (
    <div className="flex items-baseline gap-2 tabular-nums">
      <span
        style={{ fontSize: 'var(--text-display)', color: 'var(--color-text-primary)' }}
        className="font-bold tracking-tight leading-none"
      >
        {runs}/{wickets}
      </span>
      <span
        className="text-base sm:text-lg font-semibold"
        style={{ color: 'var(--color-primary)' }}
      >
        ({overs})
      </span>
    </div>
  );
}

export function Spinner({ label = 'Loading...' }) {
  return (
    <div
      className="flex items-center justify-center gap-2 py-8"
      style={{ color: 'var(--color-text-secondary)' }}
      role="status"
    >
      <Loader2
        className="w-5 h-5 animate-spin"
        style={{ color: 'var(--color-primary)' }}
        aria-hidden="true"
      />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return (
    <div
      style={{ backgroundColor: 'var(--color-surface-secondary)' }}
      className={`animate-pulse rounded-[var(--radius-md)] ${className}`}
      aria-hidden="true"
    />
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      {Icon && (
        <div
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            color: 'var(--color-text-secondary)',
          }}
          className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        {title}
      </h3>
      {description && (
        <p className="text-xs mt-1 max-w-xs" style={{ color: 'var(--color-text-secondary)' }}>
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-danger-bg)',
        borderColor: 'rgba(198, 83, 83, 0.3)',
        borderRadius: 'var(--radius-md)',
      }}
      className="flex flex-col items-center justify-center text-center py-8 px-4 border"
      role="alert"
    >
      <AlertCircle className="w-6 h-6 mb-2" style={{ color: 'var(--color-danger)' }} aria-hidden="true" />
      <p className="text-sm font-medium" style={{ color: 'var(--color-danger)' }}>
        {message}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-3">
          Try again
        </Button>
      )}
    </div>
  );
}
