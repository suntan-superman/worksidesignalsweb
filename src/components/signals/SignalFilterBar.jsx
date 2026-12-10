import { memo } from 'react';

/**
 * Filter options for signal types
 */
const TYPE_FILTERS = [
  { value: null, label: 'All Signals', icon: '📋' },
  { value: 'drift', label: 'Drift', icon: '📈' },
  { value: 'escalation', label: 'Escalations', icon: '🚨' },
];

/**
 * Filter options for signal status
 */
const STATUS_FILTERS = [
  { value: null, label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'acknowledged', label: 'Acknowledged' },
];

/**
 * SignalFilterBar - Filter controls for the Signal Feed
 *
 * @param {Object} props
 * @param {string|null} props.selectedType - Currently selected signal type
 * @param {string|null} props.selectedStatus - Currently selected status
 * @param {Function} props.onTypeChange - Callback when type filter changes
 * @param {Function} props.onStatusChange - Callback when status filter changes
 * @param {number} [props.totalCount] - Total number of signals (for display)
 */
export const SignalFilterBar = memo(function SignalFilterBar({
  selectedType,
  selectedStatus,
  onTypeChange,
  onStatusChange,
  totalCount,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      {/* Type Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
        {TYPE_FILTERS.map((filter) => (
          <button
            key={filter.label}
            onClick={() => onTypeChange(filter.value)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium
              transition-all duration-200
              ${selectedType === filter.value
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }
            `}
          >
            <span className="text-base">{filter.icon}</span>
            <span>{filter.label}</span>
          </button>
        ))}
      </div>

      {/* Right side: Status filter & count */}
      <div className="flex items-center gap-4">
        {/* Status Dropdown */}
        <select
          value={selectedStatus || ''}
          onChange={(e) => onStatusChange(e.target.value || null)}
          className="
            px-3 py-2 text-sm font-medium
            bg-white border border-gray-300 rounded-lg
            text-gray-700
            focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
            cursor-pointer
          "
        >
          {STATUS_FILTERS.map((filter) => (
            <option key={filter.label} value={filter.value || ''}>
              {filter.label}
            </option>
          ))}
        </select>

        {/* Signal Count */}
        {totalCount !== undefined && (
          <span className="text-sm text-gray-500">
            {totalCount} {totalCount === 1 ? 'signal' : 'signals'}
          </span>
        )}
      </div>
    </div>
  );
});

export default SignalFilterBar;
