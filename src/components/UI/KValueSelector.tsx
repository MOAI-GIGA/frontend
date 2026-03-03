import React from 'react';

interface KValueSelectorProps {
  selectedKValue: 50 | 200 | 400;
  onKValueChange: (kValue: 50 | 200 | 400) => void;
  className?: string;
}

const KValueSelector: React.FC<KValueSelectorProps> = ({
  selectedKValue,
  onKValueChange,
  className = '',
}) => {
  const kValues: Array<50 | 200 | 400> = [50, 200, 400];

  return (
    <div className={`priority-selector ${className}`}>
      <div className="priority-selector-buttons">
        {kValues.map((kValue) => (
          <button
            key={kValue}
            className={`priority-button ${selectedKValue === kValue ? 'selected' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onKValueChange(kValue);
            }}
            aria-label={`Network range ${kValue}km`}
          >
            {kValue}
          </button>
        ))}
      </div>
    </div>
  );
};

export default KValueSelector;
