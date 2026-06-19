import { clsx } from '../../lib/utils';

export default function DataTable({ columns, data, rowKey, onRowClick, highlightRow }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-surface-200">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-surface-50 border-b border-surface-200">
            {columns.map((col) => (
              <th
                key={col.key}
                className={clsx(
                  'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-surface-500',
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100">
          {data.map((row, i) => {
            const isHighlighted = highlightRow?.(row, i);
            return (
              <tr
                key={rowKey(row, i)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={clsx(
                  'transition-colors',
                  isHighlighted
                    ? 'bg-emerald-50/80 border-l-[3px] border-l-emerald-500'
                    : 'bg-white hover:bg-surface-50/80',
                  onRowClick && 'cursor-pointer'
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={clsx('px-4 py-3.5 text-surface-700', col.className)}
                  >
                    {col.render ? col.render(row, i) : row[col.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
