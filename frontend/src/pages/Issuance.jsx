import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageCheck, ScanLine, AlertTriangle } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Alert from '../components/ui/Alert';
import QrScanner from '../components/features/QrScanner';
import FifoPriorityCard from '../components/features/FifoPriorityCard';
import { useAvailablePallets, useIssuePallet } from '../hooks/usePallets';
import { useToast } from '../providers/ToastProvider';
import { todayISO } from '../lib/utils';

export default function Issuance() {
  const [searchParams] = useSearchParams();
  const [palletId, setPalletId] = useState(searchParams.get('palletId') || '');
  const [issuanceDate, setIssuanceDate] = useState(todayISO());
  const [fifoViolation, setFifoViolation] = useState(null);
  const [showScanner, setShowScanner] = useState(false);

  const { data: pallets = [] } = useAvailablePallets();
  const issueMutation = useIssuePallet();
  const { toast } = useToast();

  const oldest = pallets.find((p) => p.isOldest) || pallets[0];
  const isCorrectPallet = palletId && oldest && palletId.toUpperCase() === oldest.palletId;

  useEffect(() => {
    const param = searchParams.get('palletId');
    if (param) setPalletId(param);
  }, [searchParams]);

  function handleScan(text) {
    const id = text.trim().toUpperCase();
    setPalletId(id);
    setFifoViolation(null);
    setShowScanner(false);
    toast(`Scanned pallet ${id}`, 'info');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFifoViolation(null);

    if (!palletId.trim()) {
      toast('Enter or scan a pallet ID', 'warning');
      return;
    }

    try {
      const result = await issueMutation.mutateAsync({
        palletId: palletId.trim().toUpperCase(),
        issuanceDate,
      });
      toast(`Pallet ${result.palletId} issued successfully`, 'success');
      setPalletId('');
    } catch (err) {
      if (err.status === 409 && err.data?.error === 'FIFO_VIOLATION') {
        setFifoViolation(err.data);
      } else {
        toast(err.message, 'error');
      }
    }
  }

  return (
    <div>
      <PageHeader
        title="Pallet Issuance"
        description="Issue pallets from inventory. FIFO rules are enforced — only the oldest available pallet can be issued."
      />

      <div className="mb-6">
        <FifoPriorityCard pallet={oldest} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Issue Pallet"
            description="Scan the pallet QR code or enter the pallet ID manually."
            action={
              <Button
                variant={showScanner ? 'primary' : 'secondary'}
                size="sm"
                icon={ScanLine}
                onClick={() => setShowScanner(!showScanner)}
              >
                {showScanner ? 'Hide Scanner' : 'Scan QR'}
              </Button>
            }
          />

          {showScanner && (
            <div className="mb-5">
              <QrScanner
                title="Scan Pallet QR"
                onScan={handleScan}
                onError={(msg) => toast(msg, 'warning')}
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Pallet ID"
              value={palletId}
              onChange={(e) => {
                setPalletId(e.target.value.toUpperCase());
                setFifoViolation(null);
              }}
              placeholder="e.g. P001"
              className="font-mono uppercase"
              hint={oldest ? `Expected: ${oldest.palletId}` : undefined}
            />

            <Input
              label="Issuance Date"
              type="date"
              value={issuanceDate}
              onChange={(e) => setIssuanceDate(e.target.value)}
            />

            {palletId && oldest && (
              <div className={`rounded-xl p-4 border ${
                isCorrectPallet
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-amber-50 border-amber-200'
              }`}>
                <p className={`text-sm font-medium ${
                  isCorrectPallet ? 'text-emerald-800' : 'text-amber-800'
                }`}>
                  {isCorrectPallet
                    ? '✓ This is the correct pallet to issue (FIFO compliant)'
                    : `⚠ This is not the oldest pallet. Issue ${oldest.palletId} first.`}
                </p>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              icon={PackageCheck}
              loading={issueMutation.isPending}
              disabled={!palletId.trim()}
            >
              Confirm Issuance
            </Button>
          </form>
        </Card>

        <div className="space-y-4">
          {fifoViolation && (
            <Alert variant="error" title="FIFO Violation">
              <div className="space-y-3">
                <p>{fifoViolation.message}</p>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <ViolationBox
                    label="You Scanned"
                    palletId={fifoViolation.scannedPalletId}
                    variant="error"
                  />
                  <ViolationBox
                    label="Issue This Instead"
                    palletId={fifoViolation.expectedOldestPalletId}
                    variant="success"
                    onSelect={() => {
                      setPalletId(fifoViolation.expectedOldestPalletId);
                      setFifoViolation(null);
                    }}
                  />
                </div>
              </div>
            </Alert>
          )}

          <Card>
            <CardHeader title="FIFO Rules" />
            <ul className="space-y-3 text-sm text-surface-600">
              <RuleItem number={1} text="Pallets are issued in order of dispatch date (oldest first)." />
              <RuleItem number={2} text="Only the highlighted pallet in the queue can be issued." />
              <RuleItem number={3} text="Attempting to skip the queue will be blocked by the system." />
              <RuleItem number={4} text="Once issued, a pallet cannot be reversed without admin action." />
            </ul>
          </Card>

          <Card className="bg-surface-50">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-surface-800">Warehouse Tip</p>
                <p className="text-sm text-surface-500 mt-1">
                  Always verify the physical pallet label matches the system-recommended
                  pallet before issuing.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ViolationBox({ label, palletId, variant, onSelect }) {
  const styles = {
    error: 'border-red-200 bg-red-50',
    success: 'border-emerald-200 bg-emerald-50',
  };
  const textStyles = {
    error: 'text-red-700',
    success: 'text-emerald-700',
  };

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={!onSelect}
      className={`rounded-xl border p-3 text-left ${styles[variant]} ${
        onSelect ? 'cursor-pointer hover:opacity-80' : ''
      }`}
    >
      <p className="text-xs text-surface-500 mb-1">{label}</p>
      <p className={`font-mono font-bold text-lg ${textStyles[variant]}`}>{palletId}</p>
      {onSelect && <p className="text-xs text-emerald-600 mt-1">Click to use this ID</p>}
    </button>
  );
}

function RuleItem({ number, text }) {
  return (
    <li className="flex gap-3">
      <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center shrink-0">
        {number}
      </span>
      <span>{text}</span>
    </li>
  );
}
