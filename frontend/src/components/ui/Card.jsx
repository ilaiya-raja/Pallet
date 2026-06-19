import { clsx } from '../../lib/utils';

export function Card({ children, className, padding = true }) {
  return (
    <div
      className={clsx(
        'bg-white rounded-2xl border border-surface-200 shadow-sm shadow-surface-900/5',
        padding && 'p-6',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, className }) {
  return (
    <div className={clsx('flex items-start justify-between gap-4 mb-5', className)}>
      <div>
        {title && <h3 className="text-base font-semibold text-surface-900">{title}</h3>}
        {description && <p className="text-sm text-surface-500 mt-0.5">{description}</p>}
      </div>
      {action}
    </div>
  );
}
