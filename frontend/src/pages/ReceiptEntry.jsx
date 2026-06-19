import { useState } from 'react';
import { Save, ClipboardPaste, PenLine, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Textarea from '../components/ui/Textarea';
import Alert from '../components/ui/Alert';
import QrScanner from '../components/features/QrScanner';
import BatteryIdGrid from '../components/features/BatteryIdGrid';
import { useCreatePallet } from '../hooks/usePallets';
import { useToast } from '../providers/ToastProvider';
import { validateQrPayload, SAMPLE_QR_PAYLOAD, isValidDate } from '../lib/validation';
import { todayISO } from '../lib/utils';

export default function ReceiptEntry() {
  const [mode, setMode] = useState('scan');
  const [batteryIds, setBatteryIds] = useState(null);
  const [dispatchDate, setDispatchDate] = useState('');
  const [entryDate, setEntryDate] = useState(todayISO());
  const [qrText, setQrText] = useState('');
  const [manualIds, setManualIds] = useState(Array(12).fill(''));
  const [parseError, setParseError] = useState('');
  const [createdPallet, setCreatedPallet] = useState(null);

  const createMutation = useCreatePallet();
  const { toast } = useToast();

  function applyPayload(data) {
    const error = validateQrPayload(data);
    if (error) {
      setParseError(error);
      setBatteryIds(null);
      setDispatchDate('');
      return;
    }
    setParseError('');
    setBatteryIds(data.batteryIds);
    setDispatchDate(data.dispatchDate);
    setCreatedPallet(null);
  }

  function handleQrScan(text) {
    try {
      const parsed = JSON.parse(text);
      applyPayload(parsed);
      setMode('scan');
      toast('QR code scanned successfully', 'success');
    } catch {
      setParseError('Scanned QR does not contain valid JSON data.');
    }
  }

  function handleQrPaste(text) {
    setQrText(text);
    if (!text.trim()) {
      setParseError('');
      setBatteryIds(null);
      setDispatchDate('');
      return;
    }
    try {
      applyPayload(JSON.parse(text));
    } catch {
      setParseError('Invalid JSON format. Paste a valid QR payload.');
    }
  }

  function handleManualChange(index, value) {
    const updated = [...manualIds];
    updated[index] = value;
    setManualIds(updated);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setParseError('');
    setCreatedPallet(null);

    const ids = mode === 'manual' ? manualIds : batteryIds;
    const error = validateQrPayload({ batteryIds: ids, dispatchDate });
    if (error) {
      setParseError(error);
      return;
    }
    if (!isValidDate(entryDate)) {
      setParseError('Entry date must be a valid date.');
      return;
    }

    try {
      const pallet = await createMutation.mutateAsync({
        batteryIds: ids,
        dispatchDate,
        entryDate,
      });
      setCreatedPallet(pallet);
      toast(`Pallet ${pallet.palletId} received successfully`, 'success');
      setQrText('');
      setBatteryIds(null);
      setDispatchDate('');
      setManualIds(Array(12).fill(''));
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  const hasData = mode === 'manual' ? manualIds.some(Boolean) : !!batteryIds;

  return (
    <div>
      <PageHeader
        title="Receipt Entry"
        description="Receive incoming battery pallets into inventory. Scan the vendor QR code or enter details manually."
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="flex gap-2 p-1 bg-surface-100 rounded-xl w-fit">
            {[
              { id: 'scan', label: 'QR Scan', icon: ClipboardPaste },
              { id: 'paste', label: 'Paste JSON', icon: ClipboardPaste },
              { id: 'manual', label: 'Manual', icon: PenLine },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setMode(id)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  mode === id
                    ? 'bg-white text-surface-900 shadow-sm'
                    : 'text-surface-500 hover:text-surface-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {mode === 'scan' && (
            <QrScanner
              title="Scan Vendor QR"
              onScan={handleQrScan}
              onError={(msg) => toast(msg, 'warning')}
            />
          )}

          {mode === 'paste' && (
            <Card>
              <CardHeader
                title="Paste QR Payload"
                description="Paste the JSON content from a scanned QR code."
              />
              <Textarea
                label="QR JSON Data"
                value={qrText}
                onChange={(e) => handleQrPaste(e.target.value)}
                rows={8}
                placeholder={JSON.stringify(SAMPLE_QR_PAYLOAD, null, 2)}
              />
              <Button
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={() => handleQrPaste(JSON.stringify(SAMPLE_QR_PAYLOAD, null, 2))}
              >
                Load sample data
              </Button>
            </Card>
          )}

          {mode === 'manual' && (
            <Card>
              <CardHeader
                title="Manual Battery Entry"
                description="Enter all 12 battery serial numbers individually."
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                {manualIds.map((id, i) => (
                  <Input
                    key={i}
                    label={`Battery ${i + 1}`}
                    value={id}
                    onChange={(e) => handleManualChange(i, e.target.value)}
                    placeholder={`B${String(i + 1).padStart(4, '0')}`}
                    className="font-mono text-xs"
                  />
                ))}
              </div>
              <Input
                label="Dispatch Date"
                type="date"
                value={dispatchDate}
                onChange={(e) => setDispatchDate(e.target.value)}
              />
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {parseError && <Alert variant="error" title="Validation Error">{parseError}</Alert>}

          {createdPallet && (
            <Alert variant="success" title="Pallet Received">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Pallet <strong className="font-mono">{createdPallet.palletId}</strong> is now
                  available in the FIFO queue.
                </span>
              </div>
            </Alert>
          )}

          <Card>
            <CardHeader
              title="Captured Data"
              description="Auto-populated from QR scan. Review before saving."
            />

            {(hasData || dispatchDate) ? (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-surface-400 mb-2">
                    Battery IDs ({mode === 'manual' ? manualIds.filter(Boolean).length : batteryIds?.length || 0}/12)
                  </p>
                  <BatteryIdGrid
                    batteryIds={mode === 'manual' ? manualIds.filter(Boolean) : batteryIds}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-surface-50 rounded-xl p-4 border border-surface-100">
                    <p className="text-xs text-surface-400 mb-1">Dispatch Date</p>
                    <p className="text-sm font-semibold text-surface-900">
                      {dispatchDate || '—'}
                    </p>
                  </div>
                  <div>
                    <Input
                      label="Entry Date (Received)"
                      type="date"
                      value={entryDate}
                      onChange={(e) => setEntryDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-surface-400">
                <ClipboardPaste className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Scan or paste QR data to preview</p>
              </div>
            )}
          </Card>

          <form onSubmit={handleSubmit}>
            <Button
              type="submit"
              size="lg"
              className="w-full"
              icon={Save}
              loading={createMutation.isPending}
              disabled={!hasData || !dispatchDate}
            >
              Save to Inventory
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
