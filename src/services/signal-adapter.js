/** Convert the API's persisted signal schema to the view model used by cards. */
export const toSignalView = (signal) => ({
  ...signal,
  type: (signal.signalType || signal.type || '').toLowerCase(),
  status: (signal.status || '').toLowerCase(),
  headline: signal.headline || signal.summary,
  timeWindow: signal.window || signal.timeWindow,
  scoreBand: typeof signal.scoreBand === 'string' ? signal.scoreBand :
    signal.score >= 80 ? 'ACT_SOON' : signal.score >= 60 ? 'INVESTIGATE' :
      signal.score >= 40 ? 'MONITOR' : signal.score >= 20 ? 'FYI' : 'LOW',
  context: signal.context || {
    baselineAvg: signal.values?.baseline,
    currentAvg: signal.values?.current,
    deltaPercent: signal.values?.deltaPct,
    trendDirection: signal.values?.deltaPct > 0 ? 'increasing' :
      signal.values?.deltaPct < 0 ? 'decreasing' : 'stable',
    alertCount: signal.escalation?.alertCountCurrent,
    baselineAlertCount: signal.escalation?.alertCountBaseline,
    multiplier: signal.escalation?.multiplier,
    severityBreakdown: signal.escalation?.alertsBySeverity,
  },
});

export const toSignalFeed = (data) => ({
  signals: (data.items || data.signals || []).map(toSignalView),
  pagination: {
    count: data.meta?.count ?? data.pagination?.count,
    hasMore: data.meta?.hasMore ?? data.pagination?.hasMore ?? false,
    nextCursor: data.nextCursor ?? data.pagination?.nextCursor ?? null,
  },
});
