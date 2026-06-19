export function isValidDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const date = new Date(dateStr + 'T00:00:00');
  return !isNaN(date.getTime());
}

export function validateQrPayload(data) {
  if (!data || typeof data !== 'object') {
    return 'Invalid QR data: expected battery IDs and dispatch date.';
  }
  if (!Array.isArray(data.batteryIds)) {
    return 'Battery IDs must be provided as a list.';
  }
  if (data.batteryIds.length !== 12) {
    return `Exactly 12 battery IDs are required (found ${data.batteryIds.length}).`;
  }
  for (const id of data.batteryIds) {
    if (typeof id !== 'string' || id.trim() === '') {
      return 'Each battery ID must be a non-empty value.';
    }
  }
  const unique = new Set(data.batteryIds);
  if (unique.size !== 12) {
    return 'Duplicate battery IDs detected. Each ID must be unique.';
  }
  if (!isValidDate(data.dispatchDate)) {
    return 'Dispatch date must be a valid date (YYYY-MM-DD).';
  }
  return null;
}

export const SAMPLE_QR_PAYLOAD = {
  batteryIds: [
    'B0001', 'B0002', 'B0003', 'B0004', 'B0005', 'B0006',
    'B0007', 'B0008', 'B0009', 'B0010', 'B0011', 'B0012',
  ],
  dispatchDate: '2026-06-01',
};
