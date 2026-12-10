import { memo } from 'react';

/**
 * Score bands with their display properties
 */
const SCORE_BANDS = {
  ACT_SOON: {
    label: 'Act Soon',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    borderColor: 'border-red-200',
    icon: '🔴',
  },
  INVESTIGATE: {
    label: 'Investigate',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-800',
    borderColor: 'border-orange-200',
    icon: '🟠',
  },
  MONITOR: {
    label: 'Monitor',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    borderColor: 'border-yellow-200',
    icon: '🟡',
  },
  FYI: {
    label: 'FYI',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-800',
    borderColor: 'border-blue-200',
    icon: '🔵',
  },
  LOW: {
    label: 'Low',
    bgColor: 'bg-gray-100',
    textColor: 'text-gray-600',
    borderColor: 'border-gray-200',
    icon: '⚪',
  },
};

/**
 * Get score band from numeric score
 * @param {number} score - Signal score (0-100)
 * @returns {string} Score band key
 */
const getScoreBand = (score) => {
  if (score >= 80) return 'ACT_SOON';
  if (score >= 60) return 'INVESTIGATE';
  if (score >= 40) return 'MONITOR';
  if (score >= 20) return 'FYI';
  return 'LOW';
};

/**
 * SignalScoreBadge - Displays a signal's score with color-coded urgency
 *
 * @param {Object} props
 * @param {number} props.score - The signal score (0-100)
 * @param {string} [props.scoreBand] - Pre-computed score band (optional, will be calculated from score if not provided)
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Badge size
 * @param {boolean} [props.showLabel=false] - Whether to show the band label
 * @param {boolean} [props.showIcon=false] - Whether to show the band icon
 */
export const SignalScoreBadge = memo(function SignalScoreBadge({
  score,
  scoreBand,
  size = 'md',
  showLabel = false,
  showIcon = false,
}) {
  const band = scoreBand || getScoreBand(score);
  const bandConfig = SCORE_BANDS[band] || SCORE_BANDS.LOW;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 font-semibold rounded-full border
        ${bandConfig.bgColor} ${bandConfig.textColor} ${bandConfig.borderColor}
        ${sizeClasses[size]}
      `}
      title={`Score: ${score} - ${bandConfig.label}`}
    >
      {showIcon && <span className="text-xs">{bandConfig.icon}</span>}
      <span>{score}</span>
      {showLabel && <span className="font-medium">• {bandConfig.label}</span>}
    </span>
  );
});

export default SignalScoreBadge;
