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

  const getInputValue = (val: number) => {
    return max -val;
  };

  const getRealValue = (inputVal: number) => {
    return max - inputVal;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = parseInt(e.target.value, 10);
    const newValue = getRealValue(inputValue);
    console.log(`🎹️ Slider change:`, {
      inputValue: inputValue,
      newValue: newValue,
      min: min,
      max: max
    });
    onChange(newValue);
  };

  const getColorForValue = (val: number) => {
    // La misma escala de colores que en MapContainer
    if (val <= 25) return '#7CCF35';    // Verde
    if (val <= 50) return '#FFDF20';    // Amarillo
    if (val <= 75) return '#FF8904';    // Naranja
    return '#E7180B';                   // Rojo
  };

  const getTrackBackground = () => {
    // Crear un gradiente INVERTIDO para que coincida con la escala de colores inversa
    // Ahora 100 está a la izquierda (rojo) y 0 a la derecha (verde)
    return `linear-gradient(to right, 
      #9F0712 0%,       // Granate para 100 (izquierda)
      #E7180B 25%,      // Rojo para 75
      #FF8904 50%,      // Naranja para 50
      #FFDF20 75%,      // Amarillo para 25
      #7CCF35 100%      // Verde para 0 (derecha)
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
            value={getInputValue(value)}
            onChange={handleChange}
            className="global-slider"
            style={{
              background: getTrackBackground()
            }}
          />
        </div>

        {showLabels && (
          <div className="slider-labels">
            <span>100</span>
            <span>75</span>
            <span>50</span>
            <span>25</span>
            <span>0</span>
          </div>
        )}
        
        <p className="slider-description">
          Showing points with index values from {value} to {min}
        </p>
      </div>
    </div>
  );
};

export default Slider;