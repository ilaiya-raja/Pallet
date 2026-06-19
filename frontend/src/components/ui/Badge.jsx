import { clsx } from '../../lib/utils';

const colors = {
  blue: 'bg-brand-100 text-brand-700 ring-brand-200',
  green: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-100 text-amber-800 ring-amber-200',
  red: 'bg-red-100 text-red-700 ring-red-200',
  slate: 'bg-surface-100 text-surface-600 ring-surface-200',
};

export default function Badge({ children, color = 'slate', className, dot }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ring-1 ring-inset',
        colors[color],
        className
      )}
    >
      {dot && (
        <span className={clsx('w-1.5 h-1.5 rounded-full', {
          'bg-brand-500': color === 'blue',
          'bg-emerald-500': color === 'green',
          'bg-amber-500': color === 'amber',
          'bg-red-500': color === 'red',
          'bg-surface-400': color === 'slate',
        })} />
      )}
      {children}
    </span>
  );
}
