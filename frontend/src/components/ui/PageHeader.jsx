import { clsx } from '../../lib/utils';

export default function PageHeader({ title, description, action, children }) {
  return (
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-surface-900">{title}</h1>
          {description && (
            <p className="text-sm text-surface-500 mt-1 max-w-2xl">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
