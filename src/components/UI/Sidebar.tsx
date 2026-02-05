import React from 'react';

interface LayerConfig {
  id: string;
  name: string;
  description: string;
  color: string;
  visible: boolean;
  minValue: number;
  maxValue: number;
}

interface SidebarProps {
  activeLayers: LayerConfig[];
  onToggleLayer: (layerId: string) => void;
  onToggleAllLayers: (visible: boolean) => void;
  heatLayerVisible: boolean;
  onToggleHeatLayer: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeLayers, 
  onToggleLayer,
  onToggleAllLayers,
  heatLayerVisible,
  onToggleHeatLayer 
}) => {
  return (
    <div className="giga-maps-sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <h2 className="sidebar-title">
          Giga Maps
        </h2>
        <p className="sidebar-subtitle">
          UNICEF Project Connect
        </p>
      </div>

      {/* Controls */}
      <div className="sidebar-content">
        {/* Control para todas las capas */}
        <div className="heat-layer-toggle">
          <label className="toggle-container">
            <div>
              <span className="toggle-label">
                All Data Layers
              </span>
              <p className="toggle-description">
                Toggle all school data layers
              </p>
            </div>
            <div className="toggle-switch">
              <input
                type="checkbox"
                checked={activeLayers.every(l => l.visible)}
                onChange={(e) => onToggleAllLayers(e.target.checked)}
                style={{ display: 'none' }}
              />
              <div className={`toggle-switch-track ${activeLayers.every(l => l.visible) ? 'active' : 'inactive'}`}>
                <div className={`toggle-switch-thumb ${activeLayers.every(l => l.visible) ? 'active' : 'inactive'}`} />
              </div>
            </div>
          </label>
        </div>

        {/* Toggles para capas individuales */}
        <div className="layer-toggles" style={{ marginBottom: '24px' }}>
          <h3 className="legend-title" style={{ marginBottom: '16px' }}>
            DATA LAYERS
          </h3>
          
          {activeLayers.map((layer) => (
            <div key={layer.id} className="heat-layer-toggle" style={{ marginBottom: '16px' }}>
              <label className="toggle-container" style={{ cursor: 'pointer' }}>
                {/* Toggle Switch */}
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={layer.visible}
                    onChange={() => onToggleLayer(layer.id)}
                    style={{ display: 'none' }}
                  />
                  <div className={`toggle-switch-track ${layer.visible ? 'active' : 'inactive'}`}>
                    <div className={`toggle-switch-thumb ${layer.visible ? 'active' : 'inactive'}`} />
                  </div>
                </div>
                
                {/* Layer Info */}
                <div style={{ marginLeft: '12px', flex: 1 }}>
                  <span className="toggle-label" style={{ color: 'white', fontSize: '14px', fontWeight: 500 }}>
                    {layer.name}
                  </span>
                  <p className="toggle-description" style={{ color: '#9ca3af', fontSize: '12px', margin: '2px 0 0 0' }}>
                    {layer.description}
                  </p>
                </div>
                
                {/* Color indicator */}
                <div 
                  className="connectivity-dot" 
                  style={{ 
                    backgroundColor: layer.color,
                    marginLeft: '12px',
                    width: '12px',
                    height: '12px'
                  }} 
                />
              </label>
            </div>
          ))}
        </div>

        {/* Leyenda de colores para el índice */}
        <div className="connectivity-legend">
          <h3 className="legend-title">
            INDEX COLOR SCALE
          </h3>
          <div className="legend-items">
            <div className="legend-item">
              <div className="connectivity-dot" style={{ backgroundColor: '#7CCF35' }} />
              <span className="legend-text">
                0 (Low)
              </span>
            </div>
            <div className="legend-item">
              <div className="connectivity-dot" style={{ backgroundColor: '#FFDF20' }} />
              <span className="legend-text">
                25
              </span>
            </div>
            <div className="legend-item">
              <div className="connectivity-dot" style={{ backgroundColor: '#FF8904' }} />
              <span className="legend-text">
                50 (Medium)
              </span>
            </div>
            <div className="legend-item">
              <div className="connectivity-dot" style={{ backgroundColor: '#E7180B' }} />
              <span className="legend-text">
                75
              </span>
            </div>
            <div className="legend-item">
              <div className="connectivity-dot" style={{ backgroundColor: '#9F0712' }} />
              <span className="legend-text">
                100 (High)
              </span>
            </div>
          </div>
          <p className="toggle-description" style={{ 
            color: '#9ca3af', 
            fontSize: '11px', 
            margin: '12px 0 0 0',
            fontStyle: 'italic'
          }}>
            Points colored based on their index value (0-100)
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <p className="sidebar-footer-text">
          Giga-UNICEF-ITU | MOAI
        </p>
        <p className="sidebar-copyright">
          © MOAI 2026
        </p>
        <p className="filter-panel-counter" style={{ fontSize: '12px', color: '#9ca3af', marginTop: '8px' }}>
          {activeLayers.filter(l => l.visible).length} of {activeLayers.length} layers active
        </p>
      </div>
    </div>
  );
};

export default Sidebar;