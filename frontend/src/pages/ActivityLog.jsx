import { useState } from 'react';
import { ScrollText, Search, RefreshCw } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import { TableSkeleton } from '../components/ui/Spinner';
import { useActivityLogs } from '../hooks/usePallets';

const ACTION_FILTERS = [
  { id: '', label: 'All Actions' },
  { id: 'RECEIPT', label: 'Receipt' },
  { id: 'ISSUANCE', label: 'Issuance' },
  { id: 'FIFO_VIOLATION', label: 'FIFO Violation' },
];

const ACTION_STYLES = {
  RECEIPT: { color: 'green', label: 'Receipt' },
  ISSUANCE: { color: 'blue', label: 'Issuance' },
  FIFO_VIOLATION: { color: 'red', label: 'FIFO Violation' },
};

function formatTimestamp(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ActivityLog() {
  const [action, setAction] = useState('');
  const [palletId, setPalletId] = useState('');

  const filters = {
    ...(action && { action }),
    ...(palletId.trim() && { palletId: palletId.trim() }),
    limit: 100,
  };

  const { data: logs = [], isLoading, error, refetch, isFetching } = useActivityLogs(filters);

  const columns = [
    {
      key: 'timestamp',
      header: 'Date & Time',
      render: (row) => (
        <span className="text-surface-600 whitespace-nowrap">
          {formatTimestamp(row.timestamp)}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => {
        const style = ACTION_STYLES[row.action] || { color: 'slate', label: row.action };
        return <Badge color={style.color}>{style.label}</Badge>;
      },
    },
    {
      key: 'palletId',
      header: 'Pallet ID',
      render: (row) => (
        <span className="font-mono font-semibold text-surface-900">{row.palletId}</span>
      ),
    },
    {
      key: 'message',
      header: 'Details',
      render: (row) => (
        <span className="text-surface-700">{row.message}</span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Activity Log"
        description="Audit trail of all inventory operations — receipts, issuances, and FIFO violations."
        action={
          <Button
            variant="secondary"
            icon={RefreshCw}
            onClick={() => refetch()}
            loading={isFetching && !isLoading}
          >
            Refresh
          </Button>
        }
      />

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex flex-wrap gap-2">
            {ACTION_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setAction(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  action === f.id
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex-1 max-w-xs relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400 pointer-events-none" />
            <Input
              placeholder="Filter by pallet ID..."
              value={palletId}
              onChange={(e) => setPalletId(e.target.value.toUpperCase())}
              className="pl-9 font-mono"
            />
          </div>
        </div>
      </Card>

      {error && (
        <Alert variant="error" className="mb-6">{error.message}</Alert>
      )}

      <Card padding={false}>
        {isLoading ? (
          <TableSkeleton rows={8} cols={4} />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={ScrollText}
            title="No activity yet"
            description="Operations will be logged here when pallets are received or issued."
          />
        ) : (
          <>
            <div className="px-4 py-3 border-b border-surface-100 text-sm text-surface-500">
              {logs.length} log entries
            </div>
            <DataTable
              columns={columns}
              data={logs}
              rowKey={(row) => row.id}
              highlightRow={(row) => row.action === 'FIFO_VIOLATION'}
            />
          </>
        )}
      </Card>
    </div>
  );
}
