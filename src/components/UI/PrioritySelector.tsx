import React from 'react';

interface PrioritySelectorProps {
  selectedLevel: 1 | 2 | 3;
  onLevelChange: (level: 1 | 2 | 3) => void;
  className?: string;
}

const LABELS: Record<1 | 2 | 3, string> = {
  1: 'Low',
  2: 'Med',
  3: 'High',
};

const PrioritySelector: React.FC<PrioritySelectorProps> = ({
  selectedLevel,
  onLevelChange,
  className = '',
}) => {
  const levels: Array<1 | 2 | 3> = [1, 2, 3];

  return (
    <div className={`priority-selector ${className}`}>
      <div className="priority-selector-buttons">
        {levels.map((level) => (
          <button
            key={level}
            className={`priority-button ${selectedLevel === level ? 'selected' : ''}`}
            onClick={() => onLevelChange(level)}
            aria-label={`Priority level ${level} – ${LABELS[level]}`}
          >
            {LABELS[level]}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PrioritySelector;
