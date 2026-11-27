export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return '-';
  try {
    const [year, month, day] = dateString.split('-');
    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
    const d = new Date(dateString);
    return d.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDiopter(val: number): string {
  if (val === undefined || val === null || isNaN(val)) return '0.00';
  if (val > 0) return `+${val.toFixed(2)}`;
  return val.toFixed(2);
}

export function formatAxis(val: number): string {
  if (val === undefined || val === null || isNaN(val)) return '0°';
  return `${Math.round(val)}°`;
}
