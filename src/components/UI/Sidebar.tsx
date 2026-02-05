import React, { useState} from 'react';

interface LayerConfig {
  id: string;
  name: string;
  description: string;
  color: string;
  visible: boolean;
  minValue: number;
  maxValue: number;
  group?: 'priority' | 'other';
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

  const [moreLayersExpanded, setMoreLayersExpanded] = useState(true);

  const priorityLayers = activeLayers.filter(layer => layer.group === 'priority');
  const otherLayers = activeLayers.filter(layer => layer.group === 'other');

  return (
    <div className="giga-maps-sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <h2 className="sidebar-title">
          GIGA ITU
        </h2>
        <p className="sidebar-subtitle">
          UNICEF Project Connect
        </p>
      </div>

      {/* Controls */}
      <div className="sidebar-content">
        

        {/* Toggles para PRIORITY LAYERS - Siempre visibles */}
        <div className="layer-toggles" style={{ marginBottom: '24px' }}>
          <h3 className="legend-title" style={{ marginBottom: '16px' }}>
            Priority layers
          </h3>
          
          {priorityLayers.map((layer) => (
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

        {/* Toggles para MORE LAYERS - Sección desplegable (siempre expandida por defecto) */}
        <div className="layer-toggles" style={{ marginBottom: '24px' }}>
          <div 
            style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              cursor: 'pointer',
              marginBottom: '16px'
            }}
            onClick={() => setMoreLayersExpanded(!moreLayersExpanded)}
          >
            <h3 className="legend-title" style={{ margin: 0 }}>
              More layers
            </h3>
            <span style={{ color: '#9ca3af', fontSize: '20px' }}>
              {moreLayersExpanded ? '−' : '+'}
            </span>
          </div>
          
          {/* Contenido desplegable - Siempre visible según tu requerimiento */}
          <div style={{ display: moreLayersExpanded ? 'block' : 'none' }}>
            {otherLayers.map((layer) => (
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
        </div>

        {/* Control para todas las capas */}
        <div className="heat-layer-toggle">
          <label className="toggle-container">
            <div>
              <span className="toggle-label">
                All data layers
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

        {/* Leyenda de colores para el índice */}
        
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <p className="sidebar-footer-text">
          Giga-UNICEF-ITU | MOAI
        </p>
        <p className="sidebar-copyright">
          © MOAI Analytics 2026
        </p>
        <p className="filter-panel-counter" style={{ fontSize: '12px', color: '#9ca3af', marginTop: '8px' }}>
          {activeLayers.filter(l => l.visible).length} of {activeLayers.length} layers active
        </p>
      </div>
    </div>
  );
};

export default Sidebar;