import { Link } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import { Card } from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate } from '../../lib/utils';

export default function FifoPriorityCard({ pallet }) {
  if (!pallet) {
    return (
      <Card className="bg-gradient-to-br from-surface-50 to-surface-100 border-dashed">
        <div className="flex items-center gap-4 text-surface-500">
          <div className="w-12 h-12 rounded-xl bg-surface-200/60 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="font-medium text-surface-600">No pallets in queue</p>
            <p className="text-sm">Receive a pallet to begin FIFO tracking.</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-200/60 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100/40 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-600/25">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge color="green">Next to Issue</Badge>
            </div>
            <p className="text-2xl font-bold font-mono text-surface-900">{pallet.palletId}</p>
            <p className="text-sm text-surface-500 mt-0.5">
              Dispatched {formatDate(pallet.dispatchDate)} · Received {formatDate(pallet.entryDate)}
            </p>
          </div>
        </div>
        <Link to={`/issuance?palletId=${pallet.palletId}`}>
          <Button icon={ArrowRight}>
            Issue Now
          </Button>
        </Link>
      </div>
    </Card>
  );
}
