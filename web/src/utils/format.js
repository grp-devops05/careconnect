export function formatFcfa(amount) {
  const n = Number(amount) || 0;
  return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
}

export function formatDate(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
}
