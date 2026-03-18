import React, { useEffect, useRef, useState } from 'react';
import {
  MdCellTower,
  MdSchool,
  MdLayers,
  MdMenu,
  MdExpandMore,
  MdExpandLess,
  MdTerrain,
  MdFlood,
  MdRestaurant,
  MdLocalHospital,
  MdElectricalServices,
  MdWbSunny,
  MdPower,
  MdWifi,
  MdMonetizationOn,
} from 'react-icons/md';
import { IoAccessibility } from 'react-icons/io5';
import { FaEarthAfrica, FaPeopleRoof, FaRoad, FaTemperatureHigh } from 'react-icons/fa6';
import { FaWind } from 'react-icons/fa';

import { GiReceiveMoney, GiHealthNormal } from 'react-icons/gi';

import PrioritySelector from './PrioritySelector';
import KValueSelector from './KValueSelector';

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
  priorityLevel?: 1 | 2 | 3;
  isPriorityLayer?: boolean;
  lockedBy?: string;
  parentId?: string;
  children?: LayerConfig[];
  isIndependent?: boolean;
  abbreviation?: string;
  icon?: string;
}

interface SidebarProps {
  activeLayers: LayerConfig[];
  onToggleLayer: (layerId: string) => void;
  onToggleAllLayers: (visible: boolean) => void;
  heatLayerVisible: boolean;
  onToggleHeatLayer: () => void;
  onPriorityLevelChange: (layerId: string, level: 1 | 2 | 3) => void;
  onChildPriorityChange: (layerId: string, level: 1 | 2 | 3) => void;
  towerKValue: 50 | 200 | 400;
  onTowerKValueChange: (kValue: 50 | 200 | 400) => void;
  priorityLevels: {
    climate: number;
    social: number;
    access: number;
  };
  onCollapseChange?: (collapsed: boolean) => void;
  onMobileHeightChange?: (heightVh: number) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeLayers,
  onToggleLayer,
  onToggleAllLayers,
  onPriorityLevelChange,
  onChildPriorityChange,
  towerKValue,
  onTowerKValueChange,
  priorityLevels,
  onCollapseChange,
  onMobileHeightChange,
}) => {
  const MOBILE_COLLAPSED_HEIGHT_PX = 40;
  const MOBILE_MIN_EXPANDED_VH = 52;
  const MOBILE_MAX_EXPANDED_VH = 64;
  const MOBILE_COLLAPSE_THRESHOLD_VH = 30;

  const [moreLayersExpanded, setMoreLayersExpanded] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarHeightVh, setMobileSidebarHeightVh] = useState(52);
  const [isMobileViewport, setIsMobileViewport] = useState(window.innerWidth <= 768);
  const [isDragging, setIsDragging] = useState(false);
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());
  const dragStartY = useRef(0);
  const dragStartVh = useRef(52);

  // Filter priority layers and other layers (excluding children - they'll be rendered with their parents)
  const priorityLayers = activeLayers.filter(
    (layer) => layer.group === 'priority' && !layer.parentId,
  );
  const existingTowersLayer = activeLayers.find((layer) => layer.id === 'existing-towers');
  const otherLayers = activeLayers.filter(
    (layer) => layer.group === 'other' && !layer.parentId && layer.id !== 'existing-towers',
  );

  // Check if any priority layer is active
  const anyPriorityActive = priorityLayers.some((layer) => layer.visible);

  // Toggle expand/collapse for parent layers
  const toggleExpand = (layerId: string) => {
    setExpandedParents((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(layerId)) {
        newSet.delete(layerId);
      } else {
        newSet.add(layerId);
      }
      return newSet;
    });
  };

  // Helper to get children of a parent layer
  const getChildrenLayers = (parentId: string): LayerConfig[] => {
    return activeLayers.filter((layer) => layer.parentId === parentId);
  };

  const updateSidebarCollapsed = (collapsed: boolean) => {
    setSidebarCollapsed(collapsed);

    if (!collapsed && isMobileViewport && mobileSidebarHeightVh < MOBILE_MIN_EXPANDED_VH) {
      setMobileSidebarHeightVh(MOBILE_MIN_EXPANDED_VH);
    }

    onCollapseChange?.(collapsed);
  };

  const handleDragStart = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobileViewport || sidebarCollapsed) return;

    dragStartY.current = event.clientY;
    dragStartVh.current = mobileSidebarHeightVh;
    setIsDragging(true);
  };

  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth <= 768;
      setIsMobileViewport(isMobile);

      if (!isMobile) {
        setIsDragging(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    onMobileHeightChange?.(mobileSidebarHeightVh);
  }, [mobileSidebarHeightVh, onMobileHeightChange]);

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (event: PointerEvent) => {
      const deltaY = event.clientY - dragStartY.current;
      const deltaVh = (deltaY / window.innerHeight) * 100;
      const nextVh = Math.min(
        MOBILE_MAX_EXPANDED_VH,
        Math.max(MOBILE_COLLAPSE_THRESHOLD_VH - 2, dragStartVh.current - deltaVh),
      );

      setMobileSidebarHeightVh(nextVh);
    };

    const handlePointerUp = () => {
      setIsDragging(false);

      if (mobileSidebarHeightVh <= MOBILE_COLLAPSE_THRESHOLD_VH) {
        updateSidebarCollapsed(true);
        return;
      }

      updateSidebarCollapsed(false);

      const snappedVh = Math.min(
        MOBILE_MAX_EXPANDED_VH,
        Math.max(MOBILE_MIN_EXPANDED_VH, mobileSidebarHeightVh),
      );
      setMobileSidebarHeightVh(snappedVh);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, mobileSidebarHeightVh]);

  const sidebarStyle = isMobileViewport
    ? sidebarCollapsed
      ? { height: `${MOBILE_COLLAPSED_HEIGHT_PX}px`, maxHeight: `${MOBILE_COLLAPSED_HEIGHT_PX}px` }
      : { height: `${mobileSidebarHeightVh}vh`, maxHeight: `${mobileSidebarHeightVh}vh` }
    : undefined;

  // Check if a layer is locked by a priority layer
  const isLayerLocked = (layer: LayerConfig): boolean => {
    return !!layer.lockedBy;
  };

  // Check if a secondary layer is disabled (locked OR priority active)
  const isSecondaryLayerDisabled = (layer: LayerConfig): boolean => {
    if (layer.isPriorityLayer) return false;
    if (layer.isIndependent) return false;
    return isLayerLocked(layer) || anyPriorityActive;
  };

  // Handle toggle with lock check
  const handleLayerToggle = (layerId: string) => {
    const layer = activeLayers.find((l) => l.id === layerId);
    if (layer && !isSecondaryLayerDisabled(layer)) {
      onToggleLayer(layerId);
    }
  };

  const getLayerIcon = (layer: LayerConfig) => {
    const iconClass = `layer-icon ${layer.visible ? 'active' : 'inactive'}`;

    // If custom icon is specified, use it
    if (layer.icon) {
      const iconMap: { [key: string]: React.JSX.Element } = {
        FaEarthAfrica: <FaEarthAfrica className={iconClass} />,
        MdWbSunny: <MdWbSunny className={iconClass} />,
        MdTerrain: <MdTerrain className={iconClass} />,
        MdFlood: <MdFlood className={iconClass} />,
        FaWind: <FaWind className={iconClass} />,
        FaPeopleRoof: <FaPeopleRoof className={iconClass} />,
        FaRoad: <FaRoad className={iconClass} />,
        FaTemperatureHigh: <FaTemperatureHigh className={iconClass} />,
        GiReceiveMoney: <GiReceiveMoney className={iconClass} />,
        GiHealthNormal: <GiHealthNormal className={iconClass} />,
        MdRestaurant: <MdRestaurant className={iconClass} />,
        MdLocalHospital: <MdLocalHospital className={iconClass} />,
        MdElectricalServices: <MdElectricalServices className={iconClass} />,
        IoAccessibility: <IoAccessibility className={iconClass} />,
        MdPower: <MdPower className={iconClass} />,
        MdWifi: <MdWifi className={iconClass} />,
        MdSchool: <MdSchool className={iconClass} />,
        MdCellTower: <MdCellTower className={iconClass} />,
        MdLayers: <MdLayers className={iconClass} />,
        MdMonetizationOn: <MdMonetizationOn className={iconClass} />,
      };
      return iconMap[layer.icon] || <MdLayers className={iconClass} />;
    }

    // Fallback to layer type
    if (layer.layer === 'school') {
      return <MdSchool className={iconClass} />;
    }
    if (layer.layer === 'tower') {
      return <MdCellTower className={iconClass} />;
    }
    return <MdLayers className={iconClass} />; // Default a layers icon
  };

  return (
    <div
      className={`giga-maps-sidebar ${sidebarCollapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}
      style={sidebarStyle}
    >
      {/* Sidebar colapsado - Solo icono pequeño en esquina superior izquierda */}
      {sidebarCollapsed && (
        <button
          className="sidebar-collapsed-toggle"
          onClick={() => updateSidebarCollapsed(false)}
          title="Expandir sidebar"
        >
          <MdMenu size={16} />
        </button>
      )}

      {/* Sidebar expandido - Contenido completo */}
      {!sidebarCollapsed && (
        <div className="sidebar-expanded-content">
          <div
            className={`sidebar-drag-handle ${isDragging ? 'dragging' : ''}`}
            onPointerDown={handleDragStart}
            role="button"
            tabIndex={0}
            aria-label="Resize bottom menu"
          >
            <span className="sidebar-drag-handle-bar" />
          </div>

          {/* Header con botón de cerrar */}
          <div className="sidebar-header">
            {/* Isotipos a la izquierda */}
            <div className="sidebar-logos">
              <img src="/img/isotipo_giga.png" alt="GIGA" className="sidebar-logo" />
              <span className="sidebar-logo-separator">|</span>
              <img src="/img/isotipo_moai.png" alt="MOAI" className="sidebar-logo" />
            </div>

            <div className="sidebar-header-content">
              <h2 className="sidebar-title">GIGA ITU</h2>
              <p className="sidebar-subtitle">UNICEF Project Connect</p>
            </div>
            <button
              className="sidebar-close-button"
              onClick={() => updateSidebarCollapsed(true)}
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

                  {/* K Value Selector - Solo para Optimal Tower Network cuando está ACTIVA */}
                  {layer.id === 'optimal-tower-network' && layer.visible && (
                    <KValueSelector
                      selectedKValue={towerKValue}
                      onKValueChange={onTowerKValueChange}
                    />
                  )}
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
                  const disabled = isSecondaryLayerDisabled(layer);
                  const hasChildren = getChildrenLayers(layer.id).length > 0;
                  const isExpanded = expandedParents.has(layer.id);

                  return (
                    <div key={layer.id} className={`layer-item ${locked ? 'layer-locked' : ''}`}>
                      <div
                        className={`layer-toggle ${disabled ? 'disabled' : ''}`}
                        onClick={() => handleLayerToggle(layer.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        {/* Icono de expandir/colapsar para padres con hijos */}
                        {hasChildren && (
                          <div
                            className="expand-icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(layer.id);
                            }}
                            style={{ cursor: 'pointer', marginRight: '8px' }}
                          >
                            {isExpanded ? <MdExpandLess size={20} /> : <MdExpandMore size={20} />}
                          </div>
                        )}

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
                        <div className={`toggle-switch ${disabled ? 'disabled' : ''}`}>
                          <input
                            type="checkbox"
                            checked={layer.visible}
                            onChange={() => {}} // Controlado por el div
                            className="toggle-input"
                            disabled={disabled}
                          />
                          <div className={`toggle-track ${layer.visible ? 'active' : 'inactive'}`}>
                            <div
                              className={`toggle-thumb ${layer.visible ? 'active' : 'inactive'}`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Priority Selector - Solo visible cuando está BLOQUEADA por priority layer Y hay priority activa */}
                      {locked && anyPriorityActive && (
                        <PrioritySelector
                          selectedLevel={layer.priorityLevel || 2}
                          onLevelChange={(level) => {
                            onPriorityLevelChange(layer.id, level);
                            if (level === 3 && hasChildren) {
                              setExpandedParents((prev) => new Set(prev).add(layer.id));
                            }
                          }}
                        />
                      )}

                      {/* Children Layers - Solo visibles cuando el parent está expandido */}
                      {isExpanded && getChildrenLayers(layer.id).length > 0 && (
                        <div className="child-layers-container">
                          {getChildrenLayers(layer.id).map((childLayer) => {
                            const childLocked = isLayerLocked(childLayer);
                            const childDisabled = isSecondaryLayerDisabled(childLayer) || disabled;

                            // Show sub-index priority selector only when parent weight = 3 (High) AND a priority layer is active
                            let showChildPrioritySelector = false;
                            if (anyPriorityActive) {
                              if (layer.id === 'climate-index' && priorityLevels.climate === 3) {
                                showChildPrioritySelector = true;
                              } else if (
                                layer.id === 'social-index' &&
                                priorityLevels.social === 3
                              ) {
                                showChildPrioritySelector = true;
                              } else if (
                                layer.id === 'accessibility-index' &&
                                priorityLevels.access === 3
                              ) {
                                showChildPrioritySelector = true;
                              }
                            }

                            return (
                              <div
                                key={childLayer.id}
                                className={`layer-item child-layer ${childLocked ? 'layer-locked' : ''}`}
                              >
                                <div
                                  className={`layer-toggle ${childDisabled ? 'disabled' : ''}`}
                                  onClick={() => !childDisabled && handleLayerToggle(childLayer.id)}
                                  style={{ cursor: 'pointer' }}
                                >
                                  {/* Icono de la capa child */}
                                  <div
                                    className={`layer-icon-container ${childLayer.visible ? 'active' : ''}`}
                                  >
                                    {getLayerIcon(childLayer)}
                                  </div>

                                  {/* Información de la capa child */}
                                  <div className="layer-info">
                                    <div className="layer-name-container">
                                      <span className="layer-name">{childLayer.name}</span>
                                      {childLocked}
                                    </div>
                                    <p className="layer-description">{childLayer.description}</p>
                                  </div>

                                  {/* Toggle Switch para child */}
                                  <div
                                    className={`toggle-switch ${childDisabled ? 'disabled' : ''}`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={childLayer.visible}
                                      onChange={() => {}}
                                      className="toggle-input"
                                      disabled={childDisabled}
                                    />
                                    <div
                                      className={`toggle-track ${childLayer.visible ? 'active' : 'inactive'}`}
                                    >
                                      <div
                                        className={`toggle-thumb ${childLayer.visible ? 'active' : 'inactive'}`}
                                      />
                                    </div>
                                  </div>
                                </div>

                                {/* Priority Selector para child - SOLO visible cuando parent = 5 */}
                                {showChildPrioritySelector && (
                                  <PrioritySelector
                                    selectedLevel={childLayer.priorityLevel || 2}
                                    onLevelChange={(level) =>
                                      onChildPriorityChange(childLayer.id, level)
                                    }
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Existing Towers Layer - Independent section */}
            {existingTowersLayer && (
              <div className="layer-section">
                <div className="layer-item">
                  <div
                    className="layer-toggle"
                    onClick={() => handleLayerToggle(existingTowersLayer.id)}
                  >
                    {/* Icono de la capa */}
                    <div
                      className={`layer-icon-container ${existingTowersLayer.visible ? 'active' : ''}`}
                    >
                      {getLayerIcon(existingTowersLayer)}
                    </div>

                    {/* Información de la capa */}
                    <div className="layer-info">
                      <span className="layer-name">{existingTowersLayer.name}</span>
                      <p className="layer-description">{existingTowersLayer.description}</p>
                    </div>

                    {/* Toggle Switch */}
                    <div className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={existingTowersLayer.visible}
                        onChange={() => {}} // Controlado por el div
                        className="toggle-input"
                      />
                      <div
                        className={`toggle-track ${existingTowersLayer.visible ? 'active' : 'inactive'}`}
                      >
                        <div
                          className={`toggle-thumb ${existingTowersLayer.visible ? 'active' : 'inactive'}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Control para todas las capas */}
            <div className="layer-section">
              <div className="layer-item">
                <div
                  className={`layer-toggle ${anyPriorityActive ? 'disabled' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (anyPriorityActive) return; // No hacer nada si hay priority activa
                    const secondaryParentLayers = activeLayers.filter(
                      (l) => l.group === 'other' && !l.parentId,
                    );
                    const allSecondaryParentVisible =
                      secondaryParentLayers.length > 0 &&
                      secondaryParentLayers.every((l) => l.visible || l.lockedBy);
                    onToggleAllLayers(!allSecondaryParentVisible);
                  }}
                  style={{ cursor: anyPriorityActive ? 'not-allowed' : 'pointer' }}
                >
                  <div
                    className={`layer-icon-container ${activeLayers.filter((l) => l.group === 'other' && !l.parentId).every((l) => l.visible || l.lockedBy) ? 'active' : ''}`}
                  >
                    <MdLayers
                      className={`layer-icon ${activeLayers.filter((l) => l.group === 'other' && !l.parentId).every((l) => l.visible || l.lockedBy) ? 'active' : 'inactive'}`}
                    />
                  </div>
                  <div className="layer-info">
                    <span className="layer-name">All data layers</span>
                    <p className="layer-description">Toggle all secondary layers</p>
                  </div>
                  <div className={`toggle-switch ${anyPriorityActive ? 'disabled' : ''}`}>
                    <input
                      type="checkbox"
                      checked={activeLayers
                        .filter((l) => l.group === 'other' && !l.parentId)
                        .every((l) => l.visible || l.lockedBy)}
                      onChange={(e) => !anyPriorityActive && onToggleAllLayers(e.target.checked)}
                      className="toggle-input"
                      disabled={anyPriorityActive}
                    />
                    <div
                      className={`toggle-track ${activeLayers.filter((l) => l.group === 'other' && !l.parentId).every((l) => l.visible || l.lockedBy) ? 'active' : 'inactive'}`}
                    >
                      <div
                        className={`toggle-thumb ${activeLayers.filter((l) => l.group === 'other' && !l.parentId).every((l) => l.visible || l.lockedBy) ? 'active' : 'inactive'}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sidebar-footer">
            <p className="filter-counter" style={{ fontSize: '0.9rem', fontWeight: '600' }}>
              {activeLayers.filter((l) => l.visible).length} of {activeLayers.length} layers active
            </p>
            <p className="sidebar-footer-text" style={{ fontSize: '0.75rem' }}>
              GIGA-UNICEF-ITU | MOAI
            </p>
            <p className="sidebar-copyright" style={{ fontSize: '0.7rem' }}>
              ©{' '}
              <a
                href="https://moaianalytics.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit', textDecoration: 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#2563eb')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'inherit')}
              >
                MOAI Analytics
              </a>{' '}
              2026
            </p>
            <p className="sidebar-copyright" style={{ fontSize: '0.65rem', opacity: 0.7 }}>
              ©{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit', textDecoration: 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#2563eb')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'inherit')}
              >
                OpenStreetMap contributors
              </a>{' '}
              | ©{' '}
              <a
                href="https://carto.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit', textDecoration: 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#2563eb')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'inherit')}
              >
                CARTO
              </a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
