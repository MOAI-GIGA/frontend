import React from 'react';

interface KValueSelectorProps {
  selectedKValue: 50 | 200;
  onKValueChange: (kValue: 50 | 200) => void;
  className?: string;
}

const KValueSelector: React.FC<KValueSelectorProps> = ({
  selectedKValue,
  onKValueChange,
  className = '',
}) => {
  const kValues: Array<50 | 200> = [50, 200];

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
            {kValue}km
          </button>
        ))}
      </div>
    </div>
  );
};

export default KValueSelector;
