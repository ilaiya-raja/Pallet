import Badge from '../ui/Badge';

export default function PalletStatusBadge({ status }) {
  if (status === 'Available') {
    return <Badge color="green" dot>Available</Badge>;
  }
  return <Badge color="slate" dot>Issued</Badge>;
}
