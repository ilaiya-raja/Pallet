import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Battery,
  CheckCircle,
  Clock,
  ChevronDown,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import { TableSkeleton } from '../components/ui/Spinner';
import PalletStatusBadge from '../components/features/PalletStatusBadge';
import BatteryIdGrid from '../components/features/BatteryIdGrid';
import { useInventory } from '../hooks/usePallets';
import { formatDate } from '../lib/utils';

export default function Inventory() {
  const { data, isLoading, error, refetch, isFetching } = useInventory();
  const [expanded, setExpanded] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const summary = data?.summary;
  const pallets = data?.pallets || [];

  const filtered = statusFilter === 'all'
    ? pallets
    : pallets.filter((p) => p.status === statusFilter);

  const columns = [
    {
      key: 'expand',
      header: '',
      className: 'w-10',
      render: (row) => (
        <button
          onClick={() => setExpanded(expanded === row.palletId ? null : row.palletId)}
          className="p-1 rounded hover:bg-surface-100 text-surface-400"
        >
          {expanded === row.palletId ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      ),
    },
    {
      key: 'palletId',
      header: 'Pallet ID',
      render: (row) => (
        <span className="font-mono font-semibold text-surface-900">{row.palletId}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <PalletStatusBadge status={row.status} />,
    },
    {
      key: 'dispatchDate',
      header: 'Dispatch Date',
      render: (row) => formatDate(row.dispatchDate),
    },
    {
      key: 'entryDate',
      header: 'Received',
      render: (row) => formatDate(row.entryDate),
    },
    {
      key: 'issuanceDate',
      header: 'Issued',
      render: (row) => formatDate(row.issuanceDate),
    },
    {
      key: 'batteries',
      header: 'Batteries',
      render: (row) => (
        <span className="text-surface-600">{row.batteryCount || 12}</span>
      ),
    },
    {
      key: 'daysInQueue',
      header: 'Queue Age',
      render: (row) =>
        row.daysInQueue !== null ? (
          <Badge color={row.daysInQueue >= 30 ? 'red' : row.daysInQueue >= 14 ? 'amber' : 'green'}>
            {row.daysInQueue}d
          </Badge>
        ) : (
          <span className="text-surface-300">—</span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Complete view of all battery pallets in the system — available and issued."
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

      {error && (
        <Alert variant="error" className="mb-6">{error.message}</Alert>
      )}

      {summary && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={Package} label="Total Pallets" value={summary.totalPallets} color="brand" />
          <StatCard icon={Clock} label="Available" value={summary.availablePallets} sub={`${summary.availableBatteries} batteries`} color="amber" />
          <StatCard icon={CheckCircle} label="Issued" value={summary.issuedPallets} sub={`${summary.issuedBatteries} batteries`} color="emerald" />
          <StatCard icon={Battery} label="Total Batteries" value={summary.totalBatteries} sub={summary.oldestAvailable ? `Next: ${summary.oldestAvailable}` : 'Queue empty'} color="slate" />
        </div>
      )}

      <Card padding={false}>
        <div className="px-4 py-3 border-b border-surface-100 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'Available', label: 'Available' },
              { id: 'Issued', label: 'Issued' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  statusFilter === f.id
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-surface-400">{filtered.length} pallets</span>
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No inventory"
            description="Receive a pallet to start building inventory."
            action={<Link to="/"><Button>Receive Pallet</Button></Link>}
          />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={filtered}
              rowKey={(row) => row.palletId}
              highlightRow={(row) => row.status === 'Available' && row.palletId === summary?.oldestAvailable}
            />
            {expanded && (
              <div className="px-4 py-4 border-t border-surface-100 bg-surface-50">
                <p className="text-xs font-medium uppercase tracking-wider text-surface-400 mb-3">
                  Battery IDs — {expanded}
                </p>
                <BatteryIdGrid
                  batteryIds={filtered.find((p) => p.palletId === expanded)?.batteryIds}
                  compact
                />
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color }) {
  const colors = {
    brand: 'bg-brand-50 text-brand-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    slate: 'bg-surface-100 text-surface-600',
  };

  return (
    <Card className="flex items-center gap-4 !p-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-surface-500 font-medium">{label}</p>
        <p className="text-xl font-bold text-surface-900">{value}</p>
        {sub && <p className="text-[11px] text-surface-400 mt-0.5">{sub}</p>}
      </div>
    </Card>
  );
}
