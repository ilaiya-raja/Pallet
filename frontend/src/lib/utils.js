export function clsx(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function getAgeingLevel(days) {
  if (days >= 30) return { label: 'Critical', color: 'red' };
  if (days >= 14) return { label: 'Warning', color: 'amber' };
  return { label: 'Normal', color: 'emerald' };
}
