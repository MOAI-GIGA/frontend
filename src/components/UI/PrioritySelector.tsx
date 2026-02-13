import React from 'react';

interface PrioritySelectorProps {
  selectedLevel: 1 | 2 | 3 | 4 | 5;
  onLevelChange: (level: 1 | 2 | 3 | 4 | 5) => void;
  className?: string;
}

const PrioritySelector: React.FC<PrioritySelectorProps> = ({
  selectedLevel,
  onLevelChange,
  className = '',
}) => {
  const levels: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];

  return (
    <div className={`priority-selector ${className}`}>
      <div className="priority-selector-buttons">
        {levels.map((level) => (
          <button
            key={level}
            className={`priority-button ${selectedLevel === level ? 'selected' : ''}`}
            onClick={() => onLevelChange(level)}
            aria-label={`Priority level ${level}`}
          >
            {level}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PrioritySelector;
