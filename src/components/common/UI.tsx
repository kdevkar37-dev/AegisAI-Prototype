import React from 'react';
import { AlertTriangle, Inbox, Loader2, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { SeverityLevel } from '@/types';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div
    className={cn('bg-white rounded-xl border border-slate-200/90 shadow-sm', className)}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className }) => (
  <div className={cn('flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-100', className)}>
    <div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const CardBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div className={cn('p-5', className)} {...props}>
    {children}
  </div>
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}) => {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm',
    secondary: 'bg-navy-900 text-white hover:bg-navy-800 shadow-sm',
    outline: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  };
  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-lg',
    lg: 'px-5 py-2.5 text-sm rounded-xl',
  };
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'neutral' | 'blue' | 'red' | 'orange' | 'green' | 'purple' | 'amber';
  className?: string;
}> = ({ children, tone = 'neutral', className }) => {
  const tones = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    red: 'bg-rose-50 text-rose-700 border-rose-200',
    orange: 'bg-orange-50 text-orange-700 border-orange-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    purple: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
};

export const SeverityBadge: React.FC<{ severity: SeverityLevel }> = ({ severity }) => {
  const map: Record<SeverityLevel, 'red' | 'orange' | 'amber' | 'blue'> = {
    Critical: 'red',
    High: 'orange',
    Medium: 'amber',
    Low: 'blue',
  };
  return <Badge tone={map[severity]}>{severity}</Badge>;
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = status.toLowerCase();
  let tone: 'neutral' | 'blue' | 'red' | 'orange' | 'green' | 'purple' | 'amber' = 'neutral';
  if (
    s.includes('verified') ||
    s.includes('resolved') ||
    s.includes('completed') ||
    s.includes('active') ||
    s.includes('approved') ||
    s.includes('admitted') ||
    s.includes('accepted') ||
    s.includes('healthy') ||
    s.includes('rescued') ||
    s.includes('operational')
  ) {
    tone = 'green';
  } else if (
    s.includes('critical') ||
    s.includes('rejected') ||
    s.includes('suspended') ||
    s.includes('failed') ||
    s.includes('error') ||
    s.includes('down') ||
    s.includes('cancelled') ||
    s.includes('unreachable')
  ) {
    tone = 'red';
  } else if (
    s.includes('progress') ||
    s.includes('assigned') ||
    s.includes('mobilizing') ||
    s.includes('scene') ||
    s.includes('deployed') ||
    s.includes('transferred') ||
    s.includes('dispatched')
  ) {
    tone = 'blue';
  } else if (
    s.includes('pending') ||
    s.includes('under') ||
    s.includes('submitted') ||
    s.includes('escalated') ||
    s.includes('warning') ||
    s.includes('degraded') ||
    s.includes('hold') ||
    s.includes('standby')
  ) {
    tone = 'amber';
  }
  return <Badge tone={tone}>{status}</Badge>;
};

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string; hint?: string }
>(({ label, error, hint, className, ...props }, ref) => (
  <div className="space-y-1">
    {label && (
      <label className="block text-xs font-medium text-slate-700">
        {label}
        {props.required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
    )}
    <input
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100',
        error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20',
        className
      )}
      {...props}
    />
    {hint && !error && <p className="text-[11px] text-slate-500">{hint}</p>}
    {error && <p className="text-[11px] text-rose-600 font-medium">{error}</p>}
  </div>
));
Input.displayName = 'Input';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }
>(({ label, error, className, children, ...props }, ref) => (
  <div className="space-y-1">
    {label && (
      <label className="block text-xs font-medium text-slate-700">
        {label}
        {props.required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
    )}
    <select
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
        error && 'border-rose-400',
        className
      )}
      {...props}
    >
      {children}
    </select>
    {error && <p className="text-[11px] text-rose-600 font-medium">{error}</p>}
  </div>
));
Select.displayName = 'Select';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }
>(({ label, error, className, ...props }, ref) => (
  <div className="space-y-1">
    {label && (
      <label className="block text-xs font-medium text-slate-700">
        {label}
        {props.required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
    )}
    <textarea
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
        error && 'border-rose-400',
        className
      )}
      {...props}
    />
    {error && <p className="text-[11px] text-rose-600 font-medium">{error}</p>}
  </div>
));
Textarea.displayName = 'Textarea';

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'lg', children }) => {
  if (!open) return null;
  const maxWidths = { md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className={cn('w-full rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto', maxWidths[size])}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 bg-slate-50/70">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6 max-h-[78vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}> = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger }) => (
  <Modal open={open} onClose={onClose} title={title} size="md">
    <div className="flex items-start gap-3">
      <div className={cn('rounded-full p-2 shrink-0', danger ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600')}>
        <AlertTriangle className="h-5 w-5" />
      </div>
      <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
    </div>
    <div className="mt-6 flex justify-end gap-2">
      <Button variant="outline" onClick={onClose}>
        Cancel
      </Button>
      <Button
        variant={danger ? 'danger' : 'primary'}
        onClick={() => {
          onConfirm();
          onClose();
        }}
      >
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-4">
    <div className="rounded-full bg-slate-100 p-3 text-slate-400 mb-3">
      <Inbox className="h-6 w-6" />
    </div>
    <p className="text-sm font-semibold text-slate-900">{title}</p>
    <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, badge, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
    <div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
  </div>
);
