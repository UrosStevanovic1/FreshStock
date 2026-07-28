import { daysUntil, getExpiryBucket, bucketItems } from '../expiry';

describe('daysUntil', () => {
  const today = new Date('2026-07-26T00:00:00');

  it('returns 0 for today', () => {
    expect(daysUntil('2026-07-26', today)).toBe(0);
  });

  it('returns positive days for a future date', () => {
    expect(daysUntil('2026-07-29', today)).toBe(3);
  });

  it('returns negative days for a past date', () => {
    expect(daysUntil('2026-07-20', today)).toBe(-6);
  });
});

describe('getExpiryBucket', () => {
  const today = new Date('2026-07-26T00:00:00');

  it('classifies past dates as expired', () => {
    expect(getExpiryBucket('2026-07-25', today)).toBe('expired');
  });

  it('classifies dates within 3 days as expiringSoon', () => {
    expect(getExpiryBucket('2026-07-28', today)).toBe('expiringSoon');
    expect(getExpiryBucket('2026-07-29', today)).toBe('expiringSoon');
  });

  it('classifies dates beyond 3 days as fresh', () => {
    expect(getExpiryBucket('2026-08-05', today)).toBe('fresh');
  });
});

describe('bucketItems', () => {
  const today = new Date('2026-07-26T00:00:00');
  const items = [
    { id: '1', expiryDate: '2026-07-20' },
    { id: '2', expiryDate: '2026-07-27' },
    { id: '3', expiryDate: '2026-08-10' },
  ];

  it('sorts items into the correct buckets', () => {
    const result = bucketItems(items, today);
    expect(result.expired).toHaveLength(1);
    expect(result.expiringSoon).toHaveLength(1);
    expect(result.fresh).toHaveLength(1);
    expect(result.expired[0].id).toBe('1');
  });
});