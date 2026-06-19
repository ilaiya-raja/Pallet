import { clsx } from '../../lib/utils';
import { Battery } from 'lucide-react';

export default function BatteryIdGrid({ batteryIds, compact }) {
  if (!batteryIds?.length) return null;

  return (
    <div className={clsx(
      'grid gap-2',
      compact ? 'grid-cols-4 sm:grid-cols-6' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6'
    )}>
      {batteryIds.map((id, i) => (
        <div
          key={`${id}-${i}`}
          className="flex items-center gap-1.5 bg-surface-50 border border-surface-200 rounded-lg px-2.5 py-1.5"
        >
          <Battery className="w-3 h-3 text-surface-400 shrink-0" />
          <span className="text-xs font-mono font-medium text-surface-700 truncate">{id}</span>
        </div>
      ))}
    </div>
  );
}
