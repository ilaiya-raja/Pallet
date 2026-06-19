import { useState, useMemo } from 'react';
import { Download, Search, Package, FileBarChart } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Tabs from '../components/ui/Tabs';
import DataTable from '../components/ui/DataTable';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import { TableSkeleton } from '../components/ui/Spinner';
import PalletStatusBadge from '../components/features/PalletStatusBadge';
import {
  useAvailablePallets,
  useIssuedPallets,
  useAgeingReport,
} from '../hooks/usePallets';
import { formatDate, getAgeingLevel } from '../lib/utils';

const TABS = [
  { id: 'available', label: 'Available' },
  { id: 'issued', label: 'Issued' },
  { id: 'ageing', label: 'FIFO Ageing' },
];

export default function Reports() {
  const [activeTab, setActiveTab] = useState('available');
  const [search, setSearch] = useState('');

  const available = useAvailablePallets();
  const issued = useIssuedPallets();
  const ageing = useAgeingReport();

  const queries = { available, issued, ageing };
  const current = queries[activeTab];

  const filteredData = useMemo(() => {
    const data = current?.data || [];
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((p) => p.palletId.toLowerCase().includes(q));
  }, [current?.data, search]);

  const tabsWithCounts = TABS.map((t) => ({
    ...t,
    count: queries[t.id]?.data?.length,
  }));

  function exportCsv() {
    const data = filteredData;
    if (!data.length) return;

    let headers, rows;
    if (activeTab === 'available') {
      headers = ['Pallet ID', 'Dispatch Date', 'Entry Date', 'Status'];
      rows = data.map((p) => [p.palletId, p.dispatchDate, p.entryDate, p.status]);
    } else if (activeTab === 'issued') {
      headers = ['Pallet ID', 'Dispatch Date', 'Entry Date', 'Issuance Date', 'Status'];
      rows = data.map((p) => [p.palletId, p.dispatchDate, p.entryDate, p.issuanceDate, p.status]);
    } else {
      headers = ['Pallet ID', 'Dispatch Date', 'Entry Date', 'Days Elapsed', 'Age Level', 'Status'];
      rows = data.map((p) => {
        const level = getAgeingLevel(p.daysElapsed);
        return [p.palletId, p.dispatchDate, p.entryDate, p.daysElapsed, level.label, p.status];
      });
    }

    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pallet-report-${activeTab}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const columns = useMemo(() => {
    const base = [
      {
        key: 'palletId',
        header: 'Pallet ID',
        render: (row) => (
          <span className="font-mono font-semibold text-surface-900">{row.palletId}</span>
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
    ];

    if (activeTab === 'issued') {
      return [
        ...base,
        {
          key: 'issuanceDate',
          header: 'Issuance Date',
          render: (row) => formatDate(row.issuanceDate),
        },
        {
          key: 'status',
          header: 'Status',
          render: (row) => <PalletStatusBadge status={row.status} />,
        },
      ];
    }

    if (activeTab === 'ageing') {
      return [
        ...base,
        {
          key: 'daysElapsed',
          header: 'Days in Queue',
          render: (row) => {
            const level = getAgeingLevel(row.daysElapsed);
            return <Badge color={level.color}>{row.daysElapsed} days</Badge>;
          },
        },
        {
          key: 'level',
          header: 'Age Level',
          render: (row) => {
            const level = getAgeingLevel(row.daysElapsed);
            return <Badge color={level.color}>{level.label}</Badge>;
          },
        },
        {
          key: 'status',
          header: 'Status',
          render: (row) => <PalletStatusBadge status={row.status} />,
        },
      ];
    }

    return [
      ...base,
      {
        key: 'status',
        header: 'Status',
        render: (row) => <PalletStatusBadge status={row.status} />,
      },
    ];
  }, [activeTab]);

  return (
    <div>
      <PageHeader
        title="Reports"
        description="View inventory status, issuance history, and FIFO ageing analysis."
        action={
          <Button
            variant="secondary"
            icon={Download}
            onClick={exportCsv}
            disabled={!filteredData.length}
          >
            Export CSV
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <Tabs tabs={tabsWithCounts} active={activeTab} onChange={(id) => { setActiveTab(id); setSearch(''); }} />
        <div className="w-full sm:w-64 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400 pointer-events-none" />
          <Input
            placeholder="Search by pallet ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {current?.error && (
        <Alert variant="error" className="mb-6">{current.error.message}</Alert>
      )}

      <Card padding={false}>
        {current?.isLoading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : filteredData.length === 0 ? (
          <EmptyState
            icon={activeTab === 'issued' ? FileBarChart : Package}
            title={search ? 'No matching pallets' : 'No records found'}
            description={
              search
                ? `No pallets match "${search}". Try a different search term.`
                : 'Data will appear here once pallets are received or issued.'
            }
          />
        ) : (
          <>
            <div className="px-4 py-3 border-b border-surface-100 flex items-center gap-2 text-sm text-surface-500">
              <Search className="w-4 h-4" />
              Showing {filteredData.length} of {current.data.length} records
            </div>
            <DataTable
              columns={columns}
              data={filteredData}
              rowKey={(row) => row.palletId}
              highlightRow={activeTab === 'ageing' ? (row) => row.daysElapsed >= 30 : undefined}
            />
          </>
        )}
      </Card>

      {activeTab === 'ageing' && filteredData.length > 0 && (
        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          <AgeingLegend color="emerald" label="Normal" range="0–13 days" />
          <AgeingLegend color="amber" label="Warning" range="14–29 days" />
          <AgeingLegend color="red" label="Critical" range="30+ days" />
        </div>
      )}
    </div>
  );
}

function AgeingLegend({ color, label, range }) {
  const colors = {
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
  };

  return (
    <Card className="flex items-center gap-3 !p-4">
      <div className={`w-3 h-3 rounded-full ${colors[color]}`} />
      <div>
        <p className="text-sm font-medium text-surface-800">{label}</p>
        <p className="text-xs text-surface-500">{range}</p>
      </div>
    </Card>
  );
}
