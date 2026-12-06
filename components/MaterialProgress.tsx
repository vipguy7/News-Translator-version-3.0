import React from 'react';

interface MaterialCircularProgressProps {
  size?: number;
  strokeWidth?: number;
  className?: string;
  label?: string;
}

export const MaterialCircularProgress: React.FC<MaterialCircularProgressProps> = ({
  size = 20,
  strokeWidth = 3.2,
  className = 'text-[#b41e1e]',
  label = 'Loading',
}) => {
  return (
    <span
      role="progressbar"
      aria-label={label}
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg className="m3-circular-spinner w-full h-full" viewBox="22 22 44 44">
        <circle
          cx="44"
          cy="44"
          r="20.2"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth={strokeWidth}
        />
        <circle
          className="m3-circular-path"
          cx="44"
          cy="44"
          r="20.2"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
        />
      </svg>
    </span>
  );
};

interface MaterialLinearProgressProps {
  value?: number;
  indeterminate?: boolean;
  className?: string;
  label?: string;
}

export const MaterialLinearProgress: React.FC<MaterialLinearProgressProps> = ({
  value = 0,
  indeterminate = false,
  className = '',
  label = 'Progress',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : clamped}
      className={`w-full h-1.5 rounded-full overflow-hidden bg-[#ece7dd] ${className}`}
    >
      {indeterminate ? (
        <div className="h-full w-1/2 rounded-full bg-[#b41e1e] m3-linear-indeterminate" />
      ) : (
        <div
          className="h-full rounded-full bg-[#b41e1e] transition-[width] duration-300 ease-out"
          style={{ width: `${clamped}%` }}
        />
      )}
    </div>
  );
};

export const MaterialWaveIndicator: React.FC<{ className?: string }> = ({
  className = 'text-[#b41e1e]',
}) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-end gap-[2.5px] h-4 px-0.5 ${className}`}
  >
    <span className="m3-wave-bar w-[2.5px] h-2.5 bg-current rounded-full" />
    <span className="m3-wave-bar w-[2.5px] h-4 bg-current rounded-full" />
    <span className="m3-wave-bar w-[2.5px] h-3 bg-current rounded-full" />
    <span className="m3-wave-bar w-[2.5px] h-3.5 bg-current rounded-full" />
  </span>
);

export const MaterialBroadcastIndicator: React.FC<{ active?: boolean }> = ({
  active = true,
}) => (
  <span
    className="relative inline-flex items-center justify-center w-4 h-4 shrink-0"
    aria-hidden="true"
  >
    {active && (
      <span className="m3-broadcast-ring absolute inset-0 rounded-full border border-[#b41e1e]/70" />
    )}
    <span className="w-2 h-2 rounded-full bg-[#b41e1e] relative" />
  </span>
);
