import React from 'react';

interface MaterialIconProps {
  name: string;
  size?: number;
  className?: string;
  filled?: boolean;
  weight?: number;
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({
  name,
  size = 20,
  className = '',
  filled = false,
  weight = 450,
}) => {
  return (
    <span
      className={`material-symbols-outlined select-none shrink-0 ${className}`}
      style={{
        fontSize: `${size}px`,
        width: `${size}px`,
        height: `${size}px`,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${filled ? Math.max(weight, 500) : weight}, 'GRAD' 0, 'opsz' ${size >= 24 ? 24 : 20}`,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
};

export default MaterialIcon;
