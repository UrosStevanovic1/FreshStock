export type ExpiryBucket = 'expired' | 'expiringSoon' | 'fresh';

export function daysUntil(dateStr: string, today: Date = new Date()): number {
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const expiry = new Date(dateStr);
  const diffMs = expiry.getTime() - start.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getExpiryBucket(dateStr: string, today: Date = new Date()): ExpiryBucket {
  const days = daysUntil(dateStr, today);
  if (days < 0) return 'expired';
  if (days <= 3) return 'expiringSoon';
  return 'fresh';
}

export function bucketItems<T extends { expiryDate: string }>(items: T[], today: Date = new Date()) {
  const expired: T[] = [];
  const expiringSoon: T[] = [];
  const fresh: T[] = [];

  for (const item of items) {
    const bucket = getExpiryBucket(item.expiryDate, today);
    if (bucket === 'expired') expired.push(item);
    else if (bucket === 'expiringSoon') expiringSoon.push(item);
    else fresh.push(item);
  }

  return { expired, expiringSoon, fresh };
}