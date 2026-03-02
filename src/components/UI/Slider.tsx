import React from 'react';

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  title?: string;
  showLabels?: boolean;
}

const Slider: React.FC<SliderProps> = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  title = 'Index Value Filter',
  showLabels = true,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10);
    onChange(newValue);
  };

  const getColorForValue = (val: number) => {
    if (val <= 25) return '#7CCF35';
    if (val <= 50) return '#FFDF20';
    if (val <= 75) return '#FF8904';
    return '#E7180B';
  };

  // Green-to-red gradient matching the index color scale
  const getTrackBackground = () => {
    return `linear-gradient(to right, 
      #7CCF35 0%,
      #FFDF20 25%,
      #FF8904 50%,
      #E7180B 75%,
      #9F0712 100%
    )`;
  };

  return (
    <div className="global-slider-container">
      <div className="slider-content">
        <div className="slider-header">
          <span className="slider-title">{title}</span>
          <div className="slider-value-display">
            <div
              className="slider-color-indicator"
              style={{ backgroundColor: getColorForValue(value) }}
            />
          </div>
        </div>

        <div className="slider-track-container">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={handleChange}
            className="global-slider"
            style={{
              background: getTrackBackground(),
            }}
          />
        </div>

        {showLabels && (
          <div className="slider-labels">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
        )}

        <p className="slider-description">Showing points with index values ≥ {value}</p>
      </div>
    </div>
  );
};

export default Slider;
