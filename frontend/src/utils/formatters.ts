export function formatCurrency(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(Number(amount))) return '$0.00';
  const num = Number(amount);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateTimeString: string | null | undefined): string {
  if (!dateTimeString) return '—';
  try {
    const d = new Date(dateTimeString);
    if (isNaN(d.getTime())) return dateTimeString;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateTimeString;
  }
}

export function getStatusColor(status: string | undefined): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  const s = (status || '').toLowerCase();
  switch (s) {
    case 'available':
    case 'confirmed':
    case 'paid':
    case 'completed':
    case 'active':
      return {
        bg: 'bg-emerald-950/40',
        text: 'text-emerald-400',
        border: 'border-emerald-800/50',
        dot: 'bg-emerald-400',
      };
    case 'reserved':
    case 'pending':
    case 'processing':
    case 'scheduled':
      return {
        bg: 'bg-amber-950/40',
        text: 'text-amber-300',
        border: 'border-amber-800/50',
        dot: 'bg-amber-400',
      };
    case 'sold':
      return {
        bg: 'bg-blue-950/40',
        text: 'text-blue-300',
        border: 'border-blue-800/50',
        dot: 'bg-blue-400',
      };
    case 'maintenance':
    case 'under maintenance':
      return {
        bg: 'bg-purple-950/40',
        text: 'text-purple-300',
        border: 'border-purple-800/50',
        dot: 'bg-purple-400',
      };
    case 'cancelled':
    case 'rejected':
    case 'failed':
    case 'inactive':
      return {
        bg: 'bg-red-950/40',
        text: 'text-red-400',
        border: 'border-red-800/50',
        dot: 'bg-red-400',
      };
    case 'refunded':
      return {
        bg: 'bg-slate-900',
        text: 'text-slate-300',
        border: 'border-slate-700',
        dot: 'bg-slate-400',
      };
    default:
      return {
        bg: 'bg-luxora-darkGray/60',
        text: 'text-luxora-lightGray',
        border: 'border-luxora-border',
        dot: 'bg-luxora-gold',
      };
  }
}
