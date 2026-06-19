import { clsx } from '../../lib/utils';

const variants = {
  info: 'bg-brand-50 border-brand-200 text-brand-800',
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-900',
  error: 'bg-red-50 border-red-200 text-red-800',
};

export default function Alert({ variant = 'info', title, children, className, onDismiss }) {
  return (
    <div
      role="alert"
      className={clsx(
        'rounded-xl border px-4 py-3.5 text-sm',
        variants[variant],
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          {title && <p className="font-semibold mb-0.5">{title}</p>}
          <div className={title ? 'text-[13px] opacity-90' : ''}>{children}</div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
            aria-label="Dismiss"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
