import React, { useState } from 'react';
import { MdCellTower, MdSchool, MdLayers, MdMenu, MdExpandMore, MdExpandLess } from 'react-icons/md';
import PrioritySelector from './PrioritySelector';

interface LayerConfig {
  id: string;
  name: string;
  description: string;
  color: string;
  visible: boolean;
  minValue: number;
  maxValue: number;
  group?: 'priority' | 'other';
  layer?: 'school' | 'tower' | 'other';
  priorityLevel?: 1 | 2 | 3 | 4 | 5;
  isPriorityLayer?: boolean;
  lockedBy?: string;
}

interface SidebarProps {
  activeLayers: LayerConfig[];
  onToggleLayer: (layerId: string) => void;
  onToggleAllLayers: (visible: boolean) => void;
  heatLayerVisible: boolean;
  onToggleHeatLayer: () => void;
  onPriorityLevelChange: (layerId: string, level: 1 | 2 | 3 | 4 | 5) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeLayers, 
  onToggleLayer,
  onToggleAllLayers,
  onPriorityLevelChange,
}) => {

  const [moreLayersExpanded, setMoreLayersExpanded] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const priorityLayers = activeLayers.filter(layer => layer.group === 'priority');
  const otherLayers = activeLayers.filter(layer => layer.group === 'other');

  // Check if a layer is locked by a priority layer
  const isLayerLocked = (layer: LayerConfig): boolean => {
    return !!layer.lockedBy;
  };

  // Handle toggle with lock check
  const handleLayerToggle = (layerId: string) => {
    const layer = activeLayers.find(l => l.id === layerId);
    if (layer && !isLayerLocked(layer)) {
      onToggleLayer(layerId);
    }
  };

  const getLayerIcon = (layer: LayerConfig) => {
    const iconClass = `layer-icon ${layer.visible ? 'active' : 'inactive'}`;
    
    if (layer.layer === 'school') {
      return <MdSchool className={iconClass} />;
    }
    if (layer.layer === 'tower') {
      return <MdCellTower className={iconClass} />;
    }
    return <MdLayers className={iconClass} />; // Default a layers icon
  };

  return (
    <div className={`giga-maps-sidebar ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
      
      {/* Sidebar colapsado - Solo icono pequeño en esquina superior izquierda */}
      {sidebarCollapsed && (
        <button 
          className="sidebar-collapsed-toggle"
          onClick={() => setSidebarCollapsed(false)}
          title="Expandir sidebar"
        >
          <MdMenu size={16} />
        </button>
      )}

      {/* Sidebar expandido - Contenido completo */}
      {!sidebarCollapsed && (
        <div className="sidebar-expanded-content">
          {/* Header con botón de cerrar */}
          <div className="sidebar-header">
            <div className="sidebar-header-content">
              <h2 className="sidebar-title">GIGA ITU</h2>
              <p className="sidebar-subtitle">UNICEF Project Connect</p>
            </div>
            <button 
              className="sidebar-close-button"
              onClick={() => setSidebarCollapsed(true)}
              title="Colapsar sidebar"
            >
              ×
            </button>
          </div>

          {/* Controls con scroll */}
          <div className="sidebar-scrollable-content">
            
            {/* Toggles para PRIORITY LAYERS */}
            <div className="layer-section">
              <h3 className="section-title">Priority layers</h3>
              
              {priorityLayers.map((layer) => (
                <div key={layer.id} className="layer-item">
                  <div className="layer-toggle" onClick={() => handleLayerToggle(layer.id)}>
                    
                    {/* Icono de la capa */}
                    <div className={`layer-icon-container ${layer.visible ? 'active' : ''}`}>
                      {getLayerIcon(layer)}
                    </div>
                    
                    {/* Información de la capa */}
                    <div className="layer-info">
                      <span className="layer-name">{layer.name}</span>
                      <p className="layer-description">{layer.description}</p>
                    </div>
                    
                    
                    
                    {/* Toggle Switch */}
                    <div className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={layer.visible}
                        onChange={() => {}} // Controlado por el div
                        className="toggle-input"
                      />
                      <div className={`toggle-track ${layer.visible ? 'active' : 'inactive'}`}>
                        <div className={`toggle-thumb ${layer.visible ? 'active' : 'inactive'}`} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Toggles para MORE LAYERS */}
            <div className="layer-section">
              <div 
                className="section-header-expandable"
                onClick={() => setMoreLayersExpanded(!moreLayersExpanded)}
              >
                <h3 className="section-title">More layers</h3>
                {moreLayersExpanded ? <MdExpandLess size={20} /> : <MdExpandMore size={20} />}
              </div>
              
              <div className={`expandable-layers ${moreLayersExpanded ? 'expanded' : 'collapsed'}`}>
                {otherLayers.map((layer) => {
                  const locked = isLayerLocked(layer);
                  
                  return (
                  <div key={layer.id} className={`layer-item ${locked ? 'layer-locked' : ''}`}>
                    <div 
                      className={`layer-toggle ${locked ? 'disabled' : ''}`} 
                      onClick={() => handleLayerToggle(layer.id)}
                      style={{ cursor: locked ? 'not-allowed' : 'pointer' }}
                    >
                      
                      {/* Icono de la capa */}
                      <div className={`layer-icon-container ${layer.visible ? 'active' : ''}`}>
                        {getLayerIcon(layer)}
                      </div>
                      
                      {/* Información de la capa */}
                      <div className="layer-info">
                        <div className="layer-name-container">
                          <span className="layer-name">{layer.name}</span>
                        </div>
                        <p className="layer-description">{layer.description}</p>
                      </div>
                      
                      
                      
                      {/* Toggle Switch */}
                      <div className={`toggle-switch ${locked ? 'disabled' : ''}`}>
                        <input
                          type="checkbox"
                          checked={layer.visible}
                          onChange={() => {}} // Controlado por el div
                          className="toggle-input"
                          disabled={locked}
                        />
                        <div className={`toggle-track ${layer.visible ? 'active' : 'inactive'}`}>
                          <div className={`toggle-thumb ${layer.visible ? 'active' : 'inactive'}`} />
                        </div>
                      </div>
                    </div>
                    
                    {/* Priority Selector - Solo visible cuando está BLOQUEADA por priority layer */}
                    {locked && (
                      <PrioritySelector
                        selectedLevel={layer.priorityLevel || 3}
                        onLevelChange={(level) => onPriorityLevelChange(layer.id, level)}
                      />
                    )}
                  </div>
                  );
                })}
              </div>
            </div>

            {/* Control para todas las capas */}
            <div className="layer-section">
              <div className="layer-item">
                <div className="layer-toggle" onClick={(e) => {
                  e.preventDefault();
                  onToggleAllLayers(!activeLayers.every(l => l.visible));
                }}>
                  <div className={`layer-icon-container ${activeLayers.every(l => l.visible) ? 'active' : ''}`}>
                    <MdLayers className={`layer-icon ${activeLayers.every(l => l.visible) ? 'active' : 'inactive'}`} />
                  </div>
                  <div className="layer-info">
                    <span className="layer-name">All data layers</span>
                    <p className="layer-description">Toggle all school data layers</p>
                  </div>
                  <div className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={activeLayers.every(l => l.visible)}
                      onChange={(e) => onToggleAllLayers(e.target.checked)}
                      className="toggle-input"
                    />
                    <div className={`toggle-track ${activeLayers.every(l => l.visible) ? 'active' : 'inactive'}`}>
                      <div className={`toggle-thumb ${activeLayers.every(l => l.visible) ? 'active' : 'inactive'}`} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="sidebar-footer">
            <p className="sidebar-footer-text">Giga-UNICEF-ITU | MOAI</p>
            <p className="sidebar-copyright">© MOAI Analytics 2026</p>
            <p className="filter-counter">
              {activeLayers.filter(l => l.visible).length} of {activeLayers.length} layers active
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;