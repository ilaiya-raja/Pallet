import { Link } from 'react-router-dom';
import { RefreshCw, Package, Clock, ArrowRight } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import { TableSkeleton } from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import FifoPriorityCard from '../components/features/FifoPriorityCard';
import PalletStatusBadge from '../components/features/PalletStatusBadge';
import { useAvailablePallets } from '../hooks/usePallets';
import { formatDate } from '../lib/utils';

export default function FifoDashboard() {
  const { data: pallets = [], isLoading, error, refetch, isFetching } = useAvailablePallets();

  const oldest = pallets.find((p) => p.isOldest) || pallets[0];
  const avgAge = pallets.length
    ? Math.round(
        pallets.reduce((sum, p) => {
          const days = Math.floor(
            (Date.now() - new Date(p.dispatchDate + 'T00:00:00')) / 86400000
          );
          return sum + days;
        }, 0) / pallets.length
      )
    : 0;

  const columns = [
    {
      key: 'palletId',
      header: 'Pallet ID',
      render: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold text-surface-900">{row.palletId}</span>
          {row.isOldest && <Badge color="green">Issue Next</Badge>}
        </div>
      ),
    },
    {
      key: 'dispatchDate',
      header: 'Dispatch Date',
      render: (row) => formatDate(row.dispatchDate),
    },
    {
      key: 'entryDate',
      header: 'Received Date',
      render: (row) => formatDate(row.entryDate),
    },
    {
      key: 'age',
      header: 'Age (Days)',
      render: (row) => {
        const days = Math.floor(
          (Date.now() - new Date(row.dispatchDate + 'T00:00:00')) / 86400000
        );
        const color = days >= 30 ? 'red' : days >= 14 ? 'amber' : 'green';
        return <Badge color={color}>{days}d</Badge>;
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <PalletStatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      render: (row) =>
        row.isOldest ? (
          <Link to={`/issuance?palletId=${row.palletId}`}>
            <Button size="sm" icon={ArrowRight}>Issue</Button>
          </Link>
        ) : null,
    },
  ];

  return (
    <div>
      <PageHeader
        title="FIFO Queue"
        description="Available pallets sorted by dispatch date. The oldest pallet must be issued first."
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
        <Alert variant="error" className="mb-6">
          {error.message}
        </Alert>
      )}

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard icon={Package} label="Available Pallets" value={pallets.length} color="brand" />
        <StatCard icon={Clock} label="Avg. Queue Age" value={`${avgAge} days`} color="amber" />
        <StatCard
          icon={ArrowRight}
          label="Next to Issue"
          value={oldest?.palletId || '—'}
          color="emerald"
          mono
        />
      </div>

      <div className="mb-6">
        <FifoPriorityCard pallet={oldest} />
      </div>

      <Card padding={false}>
        {isLoading ? (
          <TableSkeleton rows={4} cols={5} />
        ) : pallets.length === 0 ? (
          <EmptyState
            icon={Package}
            title="Queue is empty"
            description="No available pallets in inventory. Receive a pallet to start FIFO tracking."
            action={
              <Link to="/">
                <Button>Receive Pallet</Button>
              </Link>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            data={pallets}
            rowKey={(row) => row.palletId}
            highlightRow={(row) => row.isOldest}
          />
        )}
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, mono }) {
  const colors = {
    brand: 'bg-brand-50 text-brand-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  };

  return (
    <Card className="flex items-center gap-4 !p-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-surface-500 font-medium">{label}</p>
        <p className={`text-xl font-bold text-surface-900 ${mono ? 'font-mono' : ''}`}>{value}</p>
      </div>
    </Card>
  );
}
