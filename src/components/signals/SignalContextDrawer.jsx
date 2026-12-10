import { memo, useEffect, useCallback } from 'react';
import { SignalScoreBadge } from './SignalScoreBadge';

/**
 * Signal type configuration
 */
const SIGNAL_TYPES = {
  drift: {
    icon: '📈',
    label: 'Drift Signal',
    contextTitle: 'Drift Analysis',
  },
  escalation: {
    icon: '🚨',
    label: 'Escalation Signal',
    contextTitle: 'Alert Escalation',
  },
  pattern: {
    icon: '🔄',
    label: 'Pattern Signal',
    contextTitle: 'Pattern Detection',
  },
  resolution: {
    icon: '✅',
    label: 'Resolution Signal',
    contextTitle: 'Issue Resolution',
  },
};

/**
 * Format a number with appropriate precision
 */
const formatNumber = (value, decimals = 1) => {
  if (typeof value !== 'number') return value;
  return value.toFixed(decimals);
};

/**
 * Format timestamp for display
 */
const formatTimestamp = (isoString) => {
  if (!isoString) return '-';
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

/**
 * Context section for drift signals
 */
const DriftContext = memo(function DriftContext({ context }) {
  if (!context) return null;

  const trendIcon = context.trendDirection === 'increasing' ? '↗️' :
                    context.trendDirection === 'decreasing' ? '↘️' : '→';

  return (
    <div className="space-y-4">
      {/* Baseline vs Current Comparison */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
            Baseline Average
          </p>
          <p className="text-2xl font-bold text-gray-900">
            {formatNumber(context.baselineAvg)}
          </p>
        </div>
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">
            Current Average
          </p>
          <p className="text-2xl font-bold text-blue-900">
            {formatNumber(context.currentAvg)}
          </p>
        </div>
      </div>

      {/* Delta & Trend */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg">
        <div>
          <p className="text-sm text-gray-600">Change from baseline</p>
          <p className={`text-xl font-bold ${
            context.deltaPercent > 0 ? 'text-orange-600' :
            context.deltaPercent < 0 ? 'text-blue-600' : 'text-gray-600'
          }`}>
            {context.deltaPercent > 0 ? '+' : ''}{formatNumber(context.deltaPercent)}%
          </p>
        </div>
        <div className="text-3xl" title={`Trend: ${context.trendDirection}`}>
          {trendIcon}
        </div>
      </div>

      {/* Additional metrics if available */}
      {context.stdDev !== undefined && (
        <div className="text-sm text-gray-500">
          Standard deviation: {formatNumber(context.stdDev, 2)}
        </div>
      )}
    </div>
  );
});

/**
 * Context section for escalation signals
 */
const EscalationContext = memo(function EscalationContext({ context }) {
  if (!context) return null;

  return (
    <div className="space-y-4">
      {/* Alert Count Comparison */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
            Baseline Alerts
          </p>
          <p className="text-2xl font-bold text-gray-900">
            {context.baselineAlertCount}
          </p>
          <p className="text-xs text-gray-500">per shift</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4">
          <p className="text-xs font-medium text-red-600 uppercase tracking-wide mb-1">
            Current Alerts
          </p>
          <p className="text-2xl font-bold text-red-900">
            {context.alertCount}
          </p>
          <p className="text-xs text-red-500">this shift</p>
        </div>
      </div>

      {/* Multiplier */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-red-50 rounded-lg">
        <div>
          <p className="text-sm text-gray-600">Alert increase</p>
          <p className="text-xl font-bold text-red-600">
            {formatNumber(context.multiplier)}x
          </p>
        </div>
        <span className="text-3xl">📊</span>
      </div>

      {/* Severity Breakdown */}
      {context.severityBreakdown && (
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Alerts by Severity
          </p>
          <div className="flex gap-2">
            {context.severityBreakdown.critical > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                Critical: {context.severityBreakdown.critical}
              </span>
            )}
            {context.severityBreakdown.high > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                High: {context.severityBreakdown.high}
              </span>
            )}
            {context.severityBreakdown.medium > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                Medium: {context.severityBreakdown.medium}
              </span>
            )}
            {context.severityBreakdown.low > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Low: {context.severityBreakdown.low}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

/**
 * Score breakdown visualization
 */
const ScoreBreakdown = memo(function ScoreBreakdown({ components, totalScore }) {
  if (!components) return null;

  const items = [
    { label: 'Base Score', value: components.base, color: 'bg-gray-400' },
    { label: 'Severity', value: components.severity, color: 'bg-red-400' },
    { label: 'Magnitude', value: components.magnitude, color: 'bg-orange-400' },
    { label: 'Velocity', value: components.velocity, color: 'bg-yellow-400' },
    { label: 'Criticality', value: components.criticality, color: 'bg-blue-400' },
    { label: 'Recency', value: components.recency, color: 'bg-green-400' },
  ].filter(item => item.value > 0);

  const penalty = components.noisePenalty || 0;

  return (
    <div className="space-y-3">
      {/* Score bar */}
      <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
        {items.map((item, idx) => (
          <div
            key={item.label}
            className={`${item.color} transition-all duration-300`}
            style={{ width: `${(item.value / 100) * 100}%` }}
            title={`${item.label}: ${item.value}`}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 text-xs">
        {items.map(item => (
          <div key={item.label} className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full ${item.color}`} />
            <span className="text-gray-600">{item.label}</span>
            <span className="font-medium text-gray-900">+{item.value}</span>
          </div>
        ))}
        {penalty > 0 && (
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-gray-300" />
            <span className="text-gray-600">Noise Penalty</span>
            <span className="font-medium text-red-600">-{penalty}</span>
          </div>
        )}
      </div>
    </div>
  );
});

/**
 * SignalContextDrawer - Slide-out drawer showing detailed signal context
 *
 * @param {Object} props
 * @param {Object} props.signal - The signal to display
 * @param {boolean} props.isOpen - Whether the drawer is open
 * @param {Function} props.onClose - Callback to close the drawer
 */
export const SignalContextDrawer = memo(function SignalContextDrawer({
  signal,
  isOpen,
  onClose,
}) {
  const typeConfig = SIGNAL_TYPES[signal?.type] || SIGNAL_TYPES.drift;

  // Handle escape key
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose?.();
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll when drawer is open
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen || !signal) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className="
          fixed inset-y-0 right-0 z-50
          w-full max-w-lg
          bg-white shadow-xl
          transform transition-transform duration-300 ease-out
          overflow-y-auto
        "
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{typeConfig.icon}</span>
              <div>
                <h2 id="drawer-title" className="text-lg font-semibold text-gray-900">
                  {typeConfig.contextTitle}
                </h2>
                <p className="text-sm text-gray-500">{signal.assetName}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="
                p-2 -mr-2 rounded-lg
                text-gray-400 hover:text-gray-600 hover:bg-gray-100
                focus:outline-none focus:ring-2 focus:ring-primary-500
                transition-colors
              "
              aria-label="Close drawer"
            >
              <span className="text-xl">✕</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Score Section */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Signal Score
              </h3>
              <SignalScoreBadge
                score={signal.score}
                scoreBand={signal.scoreBand}
                size="lg"
                showLabel
                showIcon
              />
            </div>
            <ScoreBreakdown
              components={signal.scoreComponents}
              totalScore={signal.score}
            />
          </section>

          {/* Headline & Summary */}
          <section>
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">
              Summary
            </h3>
            <p className="text-lg font-medium text-gray-900 mb-2">
              {signal.headline}
            </p>
            <p className="text-gray-600">
              {signal.summary}
            </p>
          </section>

          {/* Time Window */}
          <section>
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">
              Time Window
            </h3>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div>
                <span className="text-gray-400">From:</span>{' '}
                <span className="font-medium">{formatTimestamp(signal.timeWindow?.start)}</span>
              </div>
              <span className="text-gray-300">→</span>
              <div>
                <span className="text-gray-400">To:</span>{' '}
                <span className="font-medium">{formatTimestamp(signal.timeWindow?.end)}</span>
              </div>
            </div>
          </section>

          {/* Context Details */}
          <section>
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
              Context Details
            </h3>
            {signal.type === 'drift' && (
              <DriftContext context={signal.context} />
            )}
            {signal.type === 'escalation' && (
              <EscalationContext context={signal.context} />
            )}
          </section>

          {/* Metadata */}
          <section className="pt-4 border-t border-gray-100">
            <div className="grid grid-cols-2 gap-4 text-sm">
              {signal.sensorName && (
                <div>
                  <p className="text-gray-400">Sensor</p>
                  <p className="font-medium text-gray-900">{signal.sensorName}</p>
                </div>
              )}
              <div>
                <p className="text-gray-400">Signal ID</p>
                <p className="font-mono text-xs text-gray-600">{signal.id}</p>
              </div>
              <div>
                <p className="text-gray-400">Detected</p>
                <p className="font-medium text-gray-900">{formatTimestamp(signal.createdAt)}</p>
              </div>
              <div>
                <p className="text-gray-400">Status</p>
                <p className="font-medium text-gray-900 capitalize">{signal.status}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
});

export default SignalContextDrawer;
