import { memo } from 'react';

/**
 * SignalFeedEmptyState - Empty state for when no signals match filters
 *
 * @param {Object} props
 * @param {string|null} [props.type] - Current type filter
 * @param {string|null} [props.status] - Current status filter
 * @param {boolean} [props.hasFilters] - Whether any filters are active
 */
export const SignalFeedEmptyState = memo(function SignalFeedEmptyState({
  type,
  status,
  hasFilters = false,
}) {
  // Different messages based on context
  let icon = '🎉';
  let title = 'All clear!';
  let message = 'No signals detected. Your operations are running smoothly.';

  if (hasFilters) {
    icon = '🔍';
    title = 'No matching signals';
    message = 'Try adjusting your filters to see more signals.';
  } else if (type === 'drift') {
    icon = '📈';
    title = 'No drift signals';
    message = 'Sensor readings are within expected ranges.';
  } else if (type === 'escalation') {
    icon = '🚨';
    title = 'No escalation signals';
    message = 'Alert frequencies are at normal levels.';
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="text-6xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">
        {title}
      </h3>
      <p className="text-gray-600 text-center max-w-md">
        {message}
      </p>

      {/* Subtle pulse animation */}
      <div className="mt-8 flex items-center gap-2 text-sm text-gray-400">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </span>
        <span>Monitoring for changes...</span>
      </div>
    </div>
  );
});

export default SignalFeedEmptyState;
