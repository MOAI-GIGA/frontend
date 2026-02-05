import React from 'react';
import type { SchoolProperties } from '../../types';

interface TooltipProps {
  school: SchoolProperties;
  activeLayers: string[];
  position: { x: number; y: number };
  onClose: () => void;
}

const Tooltip: React.FC<TooltipProps> = ({ school, activeLayers, position, onClose }) => {
  // Función para formatear valores
  const formatValue = (value?: number): string => {
    if (value === undefined || value === null) return 'N/A';
    return value.toFixed(1);
  };

  // Función para obtener color basado en valor
  const getColorForValue = (value?: number): string => {
    if (!value) return '#9ca3af';
    if (value <= 25) return '#7CCF35';
    if (value <= 50) return '#FFDF20';
    if (value <= 75) return '#FF8904';
    return '#E7180B';
  };

  return (
    <div 
      className="school-tooltip"
      style={{
        position: 'absolute',
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -100%)',
        zIndex: 1000,
      }}
    >
      <div className="tooltip-content">
        {/* Header */}
        <div className="tooltip-header">
          <h3 className="tooltip-title">{school.name}</h3>
          <button 
            className="tooltip-close"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        
        {/* Ubicación */}
        <div className="tooltip-section">
          <h4 className="tooltip-section-title">Ubicación</h4>
          <div className="tooltip-grid">
            <span className="tooltip-label">País:</span>
            <span className="tooltip-value">{school.country || 'N/A'}</span>
            
            <span className="tooltip-label">Región:</span>
            <span className="tooltip-value">{school.region || 'N/A'}</span>
          </div>
        </div>

        {/* Conectividad */}
        {school.connectivity && (
          <div className="tooltip-section">
            <h4 className="tooltip-section-title">Conectividad</h4>
            <div className="tooltip-grid">
              <span className="tooltip-label">Estado:</span>
              <span className={`tooltip-value connectivity-${school.connectivity}`}>
                {school.connectivity}
              </span>
              
              {school.hasInternet !== undefined && (
                <>
                  <span className="tooltip-label">Internet:</span>
                  <span className="tooltip-value">
                    {school.hasInternet ? '✅ Disponible' : '❌ No disponible'}
                  </span>
                </>
              )}
              
              {school.hasElectricity !== undefined && (
                <>
                  <span className="tooltip-label">Electricidad:</span>
                  <span className="tooltip-value">
                    {school.hasElectricity ? '✅ Disponible' : '❌ No disponible'}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Educación */}
        {school.educationLevel && (
          <div className="tooltip-section">
            <h4 className="tooltip-section-title">Educación</h4>
            <div className="tooltip-grid">
              <span className="tooltip-label">Nivel:</span>
              <span className="tooltip-value">{school.educationLevel}</span>
              
              {school.studentsCount && (
                <>
                  <span className="tooltip-label">Estudiantes:</span>
                  <span className="tooltip-value">{school.studentsCount.toLocaleString()}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Índices (todos disponibles, no solo los activos) */}
        <div className="tooltip-section">
          <h4 className="tooltip-section-title">Índices</h4>
          <div className="tooltip-grid">
            {/* Heat Index */}
            {school.heatIndex !== undefined && (
              <>
                <span className="tooltip-label">Heat Index:</span>
                <div className="tooltip-value-with-color">
                  <span className="tooltip-value">{formatValue(school.heatIndex)}</span>
                  <div 
                    className="tooltip-color-indicator"
                    style={{ backgroundColor: getColorForValue(school.heatIndex) }}
                  />
                </div>
              </>
            )}
            
            {/* Poverty Index */}
            {school.povertyIndex !== undefined && (
              <>
                <span className="tooltip-label">Poverty Index:</span>
                <div className="tooltip-value-with-color">
                  <span className="tooltip-value">{formatValue(school.povertyIndex)}</span>
                  <div 
                    className="tooltip-color-indicator"
                    style={{ backgroundColor: getColorForValue(school.povertyIndex) }}
                  />
                </div>
              </>
            )}
            
            {/* Aggregate Index */}
            {school.aggregateIndex !== undefined && (
              <>
                <span className="tooltip-label">Aggregate Index:</span>
                <div className="tooltip-value-with-color">
                  <span className="tooltip-value">{formatValue(school.aggregateIndex)}</span>
                  <div 
                    className="tooltip-color-indicator"
                    style={{ backgroundColor: getColorForValue(school.aggregateIndex) }}
                  />
                </div>
              </>
            )}
            
            {/* Tower Heat Index */}
            {school.towerHeatIndex !== undefined && (
              <>
                <span className="tooltip-label">Tower Heat Index:</span>
                <div className="tooltip-value-with-color">
                  <span className="tooltip-value">{formatValue(school.towerHeatIndex)}</span>
                  <div 
                    className="tooltip-color-indicator"
                    style={{ backgroundColor: getColorForValue(school.towerHeatIndex) }}
                  />
                </div>
              </>
            )}
            
            {/* Priority School Index */}
            {school.prioritySchoolIndex !== undefined && (
              <>
                <span className="tooltip-label">Priority School Index:</span>
                <div className="tooltip-value-with-color">
                  <span className="tooltip-value">{formatValue(school.prioritySchoolIndex)}</span>
                  <div 
                    className="tooltip-color-indicator"
                    style={{ backgroundColor: getColorForValue(school.prioritySchoolIndex) }}
                  />
                </div>
              </>
            )}
            
            {/* Priority Tower Index */}
            {school.priorityTowerIndex !== undefined && (
              <>
                <span className="tooltip-label">Priority Tower Index:</span>
                <div className="tooltip-value-with-color">
                  <span className="tooltip-value">{formatValue(school.priorityTowerIndex)}</span>
                  <div 
                    className="tooltip-color-indicator"
                    style={{ backgroundColor: getColorForValue(school.priorityTowerIndex) }}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Metadatos */}
        <div className="tooltip-footer">
          <span className="tooltip-metadata">
            {school.lastUpdated && `Actualizado: ${school.lastUpdated}`}
            {school.dataSource && ` | Fuente: ${school.dataSource}`}
          </span>
        </div>
      </div>
      
      {/* Flecha del tooltip */}
      <div className="tooltip-arrow" />
    </div>
  );
};

export default Tooltip;