import { describe, it, expect } from 'vitest';
import { toSignalFeed } from './signal-adapter';

describe('API signal contract', () => {
  it('renders the API response without losing signals or the continuation cursor', () => {
    const result = toSignalFeed({
      items: [{ id: 'drift-1', signalType: 'DRIFT', status: 'ACTIVE', score: 85,
        scoreBand: { label: 'Act Soon' }, summary: 'Pressure drifting 20%',
        window: { start: '2026-10-01', end: '2026-10-05' },
        values: { baseline: 100, current: 120, deltaPct: 20 } }],
      nextCursor: 'opaque-cursor', meta: { count: 1, hasMore: true },
    });
    expect(result.signals[0]).toMatchObject({
      type: 'drift', status: 'active', scoreBand: 'ACT_SOON',
      headline: 'Pressure drifting 20%', context: { baselineAvg: 100, currentAvg: 120, deltaPercent: 20 },
    });
    expect(result.pagination).toEqual({ count: 1, hasMore: true, nextCursor: 'opaque-cursor' });
  });

  it('preserves escalation counts and severity details from the persisted schema', () => {
    const result = toSignalFeed({ items: [{ signalType: 'ESCALATION', status: 'ACTIVE', score: 70,
      escalation: { alertCountCurrent: 8, alertCountBaseline: 2, multiplier: 4,
        alertsBySeverity: { critical: 1, high: 7 } } }] });
    expect(result.signals[0]).toMatchObject({ type: 'escalation', context: {
      alertCount: 8, baselineAlertCount: 2, multiplier: 4,
      severityBreakdown: { critical: 1, high: 7 },
    } });
  });
});
