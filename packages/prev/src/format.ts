// Value formatting for data-bound fragments. Locale-aware, never colour-coded:
// a "badge" value renders as a neutral Badge unless the row supplies a tone.
import type { Format } from './define';

export function formatValue(value: unknown, format: Format = 'text', currency = 'USD'): string {
  if (value === null || value === undefined || value === '') return '—';
  if (format === 'number' && typeof value === 'number') return new Intl.NumberFormat('en-US').format(value);
  if (format === 'currency' && typeof value === 'number') return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
  if (format === 'percent' && typeof value === 'number') return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(value);
  if (format === 'date') {
    const d = new Date(value as string | number);
    if (!Number.isNaN(d.getTime())) return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(d);
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

/** "createdAt" / "created_at" → "Created at". */
export function labelFor(key: string): string {
  const words = key.replace(/[_-]+/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const isNumeric = (f: Format) => f === 'number' || f === 'currency' || f === 'percent';
