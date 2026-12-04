import type { DonationHistoryRecord } from '../types.ts';

export function resolveAssetUrl(assetPath: string): string {
  if (!assetPath) return '';
  if (/^https?:\/\//i.test(assetPath) || assetPath.startsWith('data:')) {
    return assetPath;
  }
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const clean = assetPath.replace(/^\//, '');
  return `${base}/${clean}`;
}

export interface ExpiryMeta {
  label: string;
  urgency: 'critical' | 'warning' | 'nominal' | 'expired';
  hoursLeft: number;
  percentRemaining: number;
}

export function getExpiryMeta(preparedAtIso: string, expiresAtIso: string, nowMs = Date.now()): ExpiryMeta {
  const expiresMs = new Date(expiresAtIso).getTime();
  const preparedMs = new Date(preparedAtIso).getTime();
  const diffMs = expiresMs - nowMs;

  if (Number.isNaN(expiresMs) || diffMs <= 0) {
    return {
      label: 'Expired',
      urgency: 'expired',
      hoursLeft: 0,
      percentRemaining: 0,
    };
  }

  const totalWindowMs = Math.max(expiresMs - (Number.isNaN(preparedMs) ? nowMs - 3600_000 : preparedMs), 3600_000);
  const percentRemaining = Math.max(4, Math.min(100, Math.round((diffMs / totalWindowMs) * 100)));

  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hoursLeft = diffMs / 3_600_000;

  let label = '';
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    label = `${days}d ${remHours}h left`;
  } else if (hours > 0) {
    label = `${hours}h ${minutes}m left`;
  } else {
    label = `${minutes}m left`;
  }

  const urgency: ExpiryMeta['urgency'] =
    hoursLeft <= 2.5 ? 'critical' : hoursLeft <= 6 ? 'warning' : 'nominal';

  return {
    label,
    urgency,
    hoursLeft,
    percentRemaining,
  };
}

export function formatShortDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatTimeOnly(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function toDateTimeLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function exportHistoryToCsv(records: DonationHistoryRecord[]): void {
  const headers = [
    'Record ID',
    'Completed At',
    'Food Item',
    'Category',
    'Donor Name',
    'Donor Type',
    'Collector Organization',
    'Collector Type',
    'Quantity Delivered',
    'Unit',
    'Weight (kg)',
    'Meals Served',
    'Outcome',
    'Notes',
  ];

  const escapeCsv = (value: string | number) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) =>
    [
      r.id,
      r.completedAt,
      r.foodTitle,
      r.category,
      r.donorName,
      r.donorType,
      r.collectorName,
      r.collectorType,
      r.quantityDelivered,
      r.unit,
      r.weightKg,
      r.mealsServed,
      r.outcome,
      r.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tablebridge-donation-history-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
