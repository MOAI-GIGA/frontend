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
    console.log(`🎹️ Slider change:`, {
      newValue: newValue,
      min: min,
      max: max,
      showing: `values >= ${newValue}`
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
    // Gradiente de izquierda a derecha: Todos los colores → Solo rojos
    // Izquierda (0) = Todos los puntos
    // Derecha (100) = Solo rojos
    return `linear-gradient(to right, 
      #7CCF35 0%,       // Verde para 0 (muestra todos)
      #FFDF20 25%,      // Amarillo
      #FF8904 50%,      // Naranja
      #E7180B 75%,      // Rojo
      #9F0712 100%      // Granate para 100 (solo rojos)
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
              background: getTrackBackground()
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
        
        <p className="slider-description">
          Showing points with index values ≥ {value}
        </p>
      </div>
    </div>
  );
};

export default Slider;