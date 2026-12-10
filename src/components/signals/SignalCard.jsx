import { memo } from 'react';
import { SignalScoreBadge } from './SignalScoreBadge';

/**
 * Signal type configuration with icons and labels
 */
const SIGNAL_TYPES = {
  drift: {
    icon: '📈',
    label: 'Drift',
    description: 'Gradual deviation from baseline',
  },
  escalation: {
    icon: '🚨',
    label: 'Escalation',
    description: 'Alert frequency spike',
  },
  pattern: {
    icon: '🔄',
    label: 'Pattern',
    description: 'Recurring behavior detected',
  },
  resolution: {
    icon: '✅',
    label: 'Resolution',
    description: 'Issue resolved',
  },
};

/**
 * Format relative time from ISO timestamp
 * @param {string} isoString - ISO timestamp
 * @returns {string} Relative time string
 */
const formatRelativeTime = (isoString) => {
  if (!isoString) return '';

  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
};

/**
 * Format time window duration
 * @param {Object} timeWindow - { start, end } ISO timestamps
 * @returns {string} Duration string
 */
const formatTimeWindow = (timeWindow) => {
  if (!timeWindow?.start || !timeWindow?.end) return '';

  const start = new Date(timeWindow.start);
  const end = new Date(timeWindow.end);
  const diffMs = end - start;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  if (diffHours < 24) return `${diffHours}h window`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d window`;
};

/**
 * SignalCard - Card component for displaying a signal in the feed
 *
 * @param {Object} props
 * @param {Object} props.signal - The signal object
 * @param {string} props.signal.id - Signal ID
 * @param {string} props.signal.type - Signal type (drift, escalation, etc.)
 * @param {number} props.signal.score - Signal score (0-100)
 * @param {string} props.signal.scoreBand - Score band (ACT_SOON, INVESTIGATE, etc.)
 * @param {string} props.signal.headline - Short headline
 * @param {string} props.signal.summary - Detailed summary
 * @param {string} props.signal.assetName - Asset name
 * @param {string} [props.signal.sensorName] - Sensor name (for drift signals)
 * @param {Object} props.signal.timeWindow - Time window { start, end }
 * @param {string} props.signal.createdAt - Creation timestamp
 * @param {Function} [props.onViewContext] - Callback when "View Context" is clicked
 * @param {Function} [props.onClick] - Callback when card is clicked
 */
export const SignalCard = memo(function SignalCard({ signal, onViewContext, onClick }) {
  const typeConfig = SIGNAL_TYPES[signal.type] || SIGNAL_TYPES.drift;

  const handleViewContext = (e) => {
    e.stopPropagation();
    onViewContext?.(signal);
  };

  const handleClick = () => {
    onClick?.(signal);
  };

  return (
    <div
      className={`
        bg-white rounded-lg border border-gray-200 shadow-sm
        hover:shadow-md hover:border-gray-300
        transition-all duration-200 cursor-pointer
        ${onClick ? 'active:scale-[0.99]' : ''}
      `}
      onClick={handleClick}
      role="article"
      aria-label={`Signal: ${signal.headline}`}
    >
      <div className="p-4 sm:p-5">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          {/* Type Icon & Badge */}
          <div className="flex items-center gap-2">
            <span className="text-2xl" title={typeConfig.description}>
              {typeConfig.icon}
            </span>
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              {typeConfig.label}
            </span>
          </div>

          {/* Score Badge */}
          <SignalScoreBadge
            score={signal.score}
            scoreBand={signal.scoreBand}
            size="md"
            showLabel
          />
        </div>

        {/* Headline */}
        <h3 className="text-base font-semibold text-gray-900 mb-2 line-clamp-2">
          {signal.headline}
        </h3>

        {/* Summary */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {signal.summary}
        </p>

        {/* Asset & Sensor Info */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
          <span className="font-medium">{signal.assetName}</span>
          {signal.sensorName && (
            <>
              <span className="text-gray-300">•</span>
              <span>{signal.sensorName}</span>
            </>
          )}
        </div>

        {/* Footer Row */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          {/* Time Info */}
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span title="Time window analyzed">
              {formatTimeWindow(signal.timeWindow)}
            </span>
            <span className="text-gray-200">|</span>
            <span title="When signal was detected">
              {formatRelativeTime(signal.createdAt)}
            </span>
          </div>

          {/* View Context CTA */}
          {onViewContext && (
            <button
              onClick={handleViewContext}
              className="
                text-sm font-medium text-primary-600
                hover:text-primary-700 hover:underline
                focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
                rounded px-2 py-1 -mr-2
              "
            >
              View Context →
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

export default SignalCard;
