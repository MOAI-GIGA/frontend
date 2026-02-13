import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { useGeoJSON } from '../../hooks';
import { Sidebar, Slider, MapControls, ConnectivityFilter } from '../UI';
import type { LayerConfig } from '../../types';

// Types for map configuration
interface MapContainerProps {
  className?: string;
}

interface MapConfig {
  style: string;
  center: [number, number];
  zoom: number;
  attributionControl: false | maplibregl.AttributionControlOptions | undefined;
}

// Función para obtener expresión de color MapLibre
const getColorExpression = (property: string) => {
  return [
    'interpolate',
    ['linear'],
    ['get', property],
    0, '#7CCF35',    // Verde para 0
    25, '#FFDF20',   // Amarillo para 25
    50, '#FF8904',   // Naranja para 50
    75, '#E7180B',   // Rojo para 75
    100, '#9F0712'   // Granate para 100
  ];
};

// Capas disponibles
const AVAILABLE_LAYERS: LayerConfig[] = [
  {
    id: 'priority-school-index',
    name: 'Priority School Index',
    description: 'Priority index for schools based on aggregate factors',
    color: '#72311D',
    dataPath: '/data/schools_priority_idx.geojson',
    property: 'PriorityIDX_school_100',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'priority',
    layer: 'school',
    isPriorityLayer: true,
  },
  {
    id: 'priority-tower-index',
    name: 'Priority Tower Index',
    description: 'Priority index for towers based on aggregate factors',
    color: '#8F7E4F',
    dataPath: '/data/tower_priority_idx.geojson',
    property: 'PriorityIDX_tower_100',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'priority',
    layer: 'tower',
    isPriorityLayer: true,
  },
  {
    id: 'heat-index',
    name: 'Extreme Heat Index',
    description: 'Índice de calor extremo en las escuelas (0-100)',
    color: '#B80C09',
    dataPath: '/data/schools_extremeHeat_idx.geojson',
    property: 'HeatIDX_school_100',
    visible: true,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'school',
    priorityLevel: 3,
  },
  {
    id: 'poverty-index',
    name: 'Poverty Index',
    description: 'Índice de pobreza en las escuelas (0-100)',
    color: '#6B2B06',
    dataPath: '/data/School_IDX_Poverty.geojson',
    property: 'PovertyMPI_IDX_100',
    visible: true,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'school',
    priorityLevel: 3,
  },  
  {
    id: 'aggregate-index',
    name: 'School Aggregate Index',
    description: 'School aggregate index combining heat and social factors',
    color: '#921C08',
    dataPath: '/data/schools_aggregate_idx.geojson',
    property: 'AggregateIDX_school_100',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'school',
    priorityLevel: 3,
  },
  {
    id: 'tower-heat-index',
    name: 'Tower Heat Index',
    description: 'Extreme heat index for towers',
    color: '#524632',
    dataPath: '/data/tower_heat_idx.geojson',
    property: 'HeatIDX_tower_100',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'tower',
    priorityLevel: 3,
  }
  
];

const MapContainer: React.FC<MapContainerProps> = ({ className = '' }) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  
  // Estado para controlar las capas visibles
  const [activeLayers, setActiveLayers] = useState<LayerConfig[]>(AVAILABLE_LAYERS);
  
  // Estado para el valor del slider - INICIAR EN 100 (izquierda)
  const [sliderValue, setSliderValue] = useState<number>(100);

  // Estado para filtros de conectividad
  const [connectivityFilters, setConnectivityFilters] = useState({
    connected: true,
    notConnected: true,
    unknown: true,
  });
  
  // Estado para controlar el estilo del mapa
  const [currentMapStyle, setCurrentMapStyle] = useState(0);
  
  // Estilos disponibles
  const mapStyles = [
    'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
    'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
    'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json'
  ];

  // Cargar conjuntos de datos GeoJSON
  const { data: heatData, loading: heatLoading, error: heatError } = 
    useGeoJSON('/data/schools_extremeHeat_idx.geojson');
  
  const { data: povertyData, loading: povertyLoading, error: povertyError } = 
    useGeoJSON('/data/School_IDX_Poverty.geojson');
  const { data: connectivityData, loading: connectivityLoading, error: connectivityError } = 
    useGeoJSON('/data/schools_connectivity_idx.geojson');
  // Mapa de datos por tipo
  const dataMap = {
    'heat-index': heatData,
    'poverty-index': povertyData,
    'connectivity': connectivityData,
  };

  // Map configuration - usar estilo dinámico
  const mapConfig: MapConfig = {
    style: mapStyles[currentMapStyle],
    center: [35, -18], // Centrado en Mozambique
    zoom: 6,
    attributionControl: false,
  };

  // Toggle para capas individuales con lógica de prioridad
  const toggleLayer = (layerId: string) => {
    setActiveLayers(prev => {
      const layer = prev.find(l => l.id === layerId);
      if (!layer) return prev;

      // Si la capa está bloqueada, no hacer nada
      if (layer.lockedBy) return prev;

      const newVisible = !layer.visible;
      let updatedLayers = prev.map(l => 
        l.id === layerId ? { ...l, visible: newVisible } : l
      );

      // Si es una Priority Layer
      if (layer.isPriorityLayer) {
        if (newVisible) {
          // Activando Priority Layer
          if (layerId === 'priority-school-index') {
            // Schools Priority: activar y bloquear todas las secondary layers de schools
            updatedLayers = updatedLayers.map(l => {
              if (l.group === 'other' && l.layer === 'school') {
                return { ...l, visible: true, lockedBy: 'priority-school-index' };
              }
              return l;
            });
          } else if (layerId === 'priority-tower-index') {
            // Towers Priority: activar y bloquear schools + towers
            // Towers Priority domina sobre Schools Priority
            updatedLayers = updatedLayers.map(l => {
              if (l.id === 'priority-school-index') {
                // Desactivar Schools Priority si estaba activa
                return { ...l, visible: false };
              }
              if ((l.group === 'other' && l.layer === 'school') || 
                  (l.group === 'other' && l.layer === 'tower')) {
                return { ...l, visible: true, lockedBy: 'priority-tower-index' };
              }
              return l;
            });
          }
        } else {
          // Desactivando Priority Layer: liberar capas bloqueadas
          updatedLayers = updatedLayers.map(l => {
            if (l.lockedBy === layerId) {
              return { ...l, lockedBy: undefined };
            }
            return l;
          });
        }
      }

      return updatedLayers;
    });
  };

  // Toggle para todas las capas
  const toggleAllLayers = (visible: boolean) => {
    setActiveLayers(prev => {
      if (!visible) {
        // Desactivar todas y limpiar locks
        return prev.map(layer => ({ ...layer, visible: false, lockedBy: undefined }));
      } else {
        // Activar todas las capas
        // Activamos Towers Priority que incluye schools + towers
        let updatedLayers = prev.map(layer => ({ ...layer, visible: true }));
        
        // Aplicar lógica de bloqueo de Towers Priority
        updatedLayers = updatedLayers.map(l => {
          if (l.id === 'priority-school-index') {
            // Desactivar Schools Priority porque Towers domina
            return { ...l, visible: false };
          }
          if ((l.group === 'other' && l.layer === 'school') || 
              (l.group === 'other' && l.layer === 'tower')) {
            return { ...l, visible: true, lockedBy: 'priority-tower-index' };
          }
          return l;
        });
        
        return updatedLayers;
      }
    });
  };

  // Actualizar valor del slider
  const handleSliderChange = (value: number) => {
    setSliderValue(value);
  };

  // Actualizar filtros de conectividad
  const handleConnectivityChange = (filters: { connected: boolean; notConnected: boolean; unknown: boolean }) => {
    setConnectivityFilters(filters);
    console.log('🔗 Connectivity filters updated:', filters);
  };

  // Manejar cambio de nivel de prioridad
  const handlePriorityLevelChange = (layerId: string, level: 1 | 2 | 3 | 4 | 5) => {
    setActiveLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, priorityLevel: level } : layer
    ));
    console.log(`🎯 Priority level for ${layerId} set to ${level}`);
  };

  // Funciones para los controles del mapa
  const handleZoomIn = () => {
    if (map.current) {
      map.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (map.current) {
      map.current.zoomOut();
    }
  };

  const handleFitBounds = () => {
    if (!map.current) return;
    
    // Obtener todas las capas visibles con datos
    const allData = [heatData, povertyData, connectivityData].filter(Boolean);
    if (allData.length > 0) {
      const coordinates = allData.flatMap(data => 
        data && data.features.map((f: any) => f.geometry.coordinates)
      );
      
      if (coordinates.length > 0) {
        const bounds = coordinates.reduce((bounds, coord) => {
          return bounds.extend(coord as [number, number]);
        }, new maplibregl.LngLatBounds(coordinates[0], coordinates[0]));

        map.current.fitBounds(bounds, {
          padding: 60,
          maxZoom: 10,
          duration: 1000
        });
      }
    }
  };

  const handleToggleStyle = () => {
    setCurrentMapStyle((prev) => (prev + 1) % mapStyles.length);
  };

  useEffect(() => {
    if (!mapContainer.current) return;

    try {
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: mapConfig.style,
        center: mapConfig.center,
        zoom: mapConfig.zoom,
        attributionControl: mapConfig.attributionControl,
      });

      map.current.on('load', () => {
        console.log('🗺️ Map loaded successfully');
        setIsLoading(false);
        setMapError(null);
        setMapLoaded(true);
      });

      map.current.on('error', (e) => {
        console.error('❌ Map error:', e);
        setMapError('Error loading map. Please check your connection.');
        setIsLoading(false);
      });

      window.addEventListener('resize', () => map.current?.resize());

      return () => {
        window.removeEventListener('resize', () => map.current?.resize());
        map.current?.remove();
      };
    } catch (error) {
      console.error('❌ Failed to initialize map:', error);
      setMapError('Failed to initialize map');
      setIsLoading(false);
    }
  }, []);

  // Efecto para cambiar estilo del mapa
  useEffect(() => {
    if (!map.current) return;
    
    map.current.setStyle(mapStyles[currentMapStyle]);
    console.log(`🎨 Map style changed to: ${currentMapStyle === 0 ? 'Dark' : currentMapStyle === 1 ? 'Light' : 'Streets'}`);
  }, [currentMapStyle]);

  // Efecto para añadir capas cuando el mapa y datos estén listos
  useEffect(() => {
    if (!mapLoaded || !map.current) return;

    // Añadir capas para cada dataset
    AVAILABLE_LAYERS.forEach(layer => {
      const data = dataMap[layer.id as keyof typeof dataMap];
      if (!data) return;

      const sourceId = `${layer.id}-source`;
      const layerId = `${layer.id}-layer`;

      // Si la fuente ya existe, actualizar datos
      if (map.current!.getSource(sourceId)) {
        const source = map.current!.getSource(sourceId) as maplibregl.GeoJSONSource;
        source.setData(data);
      } else {
        // Crear nueva fuente
        map.current!.addSource(sourceId, {
          type: 'geojson',
          data: data,
          cluster: false,
        });

        // Añadir capa con colores basados en el índice
        map.current!.addLayer({
          id: layerId,
          type: 'circle',
          source: sourceId,
          paint: {
            'circle-radius': [
              'interpolate',
              ['linear'],
              ['zoom'],
              1, 0.5,
              5, 1.5,
              10, 3.5,
              15, 5.5,
              20, 8.5
            ],
            // Color basado en el valor del índice
            'circle-color': getColorExpression(layer.property) as any,
            'circle-opacity': 0.9,
            'circle-stroke-width': 0.5,
            'circle-stroke-color': getColorExpression(layer.property) as any,
            'circle-stroke-opacity': 0.2,
          },
          layout: {
            visibility: layer.visible ? 'visible' : 'none'
          }
        });

        console.log(`✅ Added layer: ${layer.name} with color scaling`);
      }
    });

    // Enfocar en Mozambique si hay datos
    const allData = [heatData, povertyData, connectivityData].filter(Boolean);
    if (allData.length > 0) {
      const coordinates = allData.flatMap(data => 
        data && data.features.map((f: any) => f.geometry.coordinates)
      );
      
      if (coordinates.length > 0) {
        const bounds = coordinates.reduce((bounds, coord) => {
          return bounds.extend(coord as [number, number]);
        }, new maplibregl.LngLatBounds(coordinates[0], coordinates[0]));

        map.current.fitBounds(bounds, {
          padding: 50,
          maxZoom: 8,
        });
      }
    }
  }, [mapLoaded, heatData, povertyData, connectivityData, currentMapStyle]);

  // Efecto para controlar visibilidad de capas
  useEffect(() => {
    if (!map.current) return;

    activeLayers.forEach(layer => {
      const layerId = `${layer.id}-layer`;
      if (map.current!.getLayer(layerId)) {
        map.current!.setLayoutProperty(
          layerId,
          'visibility',
          layer.visible ? 'visible' : 'none'
        );
        console.log(`${layer.name} layer ${layer.visible ? 'visible' : 'hidden'}`);
      }
    });
  }, [activeLayers]);

  // Efecto para aplicar filtro del slider a las capas visibles (sin conectividad)
  useEffect(() => {
    if (!map.current) return;

    activeLayers
      .filter(layer => layer.visible && layer.layer !== 'school') // Solo capas que no son escuelas (torres)
      .forEach(layer => {
        const layerId = `${layer.id}-layer`;
        if (map.current!.getLayer(layerId)) {
          // Aplicar filtro que muestre solo los puntos con valores ENTRE 0 y sliderValue
          map.current!.setFilter(layerId, [
            'all',
            ['has', layer.property],
            ['>=', ['get', layer.property], 0],
            ['<=', ['get', layer.property], sliderValue]
          ] as any);
        }
      });
    
    console.log(`🎚️ Slider value: ${sliderValue}, applied to non-school layers`);
  }, [sliderValue, activeLayers]);
  // Efecto para aplicar filtros de conectividad a todas las capas visibles
  useEffect(() => {
    if (!map.current || !connectivityData) return;

    // Aplicar filtros de conectividad a todas las capas de escuelas visibles
    activeLayers
      .filter(layer => layer.visible && layer.layer === 'school')
      .forEach(layer => {
        const layerId = `${layer.id}-layer`;
        if (!map.current!.getLayer(layerId)) return;

        // Crear filtro basado en los estados seleccionados
        const connectivityConditions = [];
        if (connectivityFilters.connected) {
          connectivityConditions.push(['==', ['get', 'connectivity_status'], 'connected']);
        }
        if (connectivityFilters.notConnected) {
          connectivityConditions.push(['==', ['get', 'connectivity_status'], 'not_connected']);
        }
        if (connectivityFilters.unknown) {
          connectivityConditions.push(['==', ['get', 'connectivity_status'], 'unknown']);
        }

        // Combinar con filtro de slider existente
        const sliderFilter: any = [
          'all',
          ['has', layer.property],
          ['>=', ['get', layer.property], 0],
          ['<=', ['get', layer.property], sliderValue]
        ];

        // Si no hay condiciones de conectividad seleccionadas, ocultar todos los puntos
        if (connectivityConditions.length === 0) {
          map.current!.setFilter(layerId, ['==', ['get', 'connectivity_status'], 'none'] as any);
        } else {
          const connectivityFilter: any = connectivityConditions.length === 1 
            ? connectivityConditions[0]
            : ['any', ...connectivityConditions];
          
          // Combinar filtros de slider y conectividad
          map.current!.setFilter(layerId, ['all', sliderFilter, connectivityFilter] as any);
        }
      });

    console.log(`🔗 Connectivity filters applied:`, {
      connected: connectivityFilters.connected,
      notConnected: connectivityFilters.notConnected, 
      unknown: connectivityFilters.unknown
    });
  }, [connectivityFilters, activeLayers, sliderValue, connectivityData]);
  return (
    <div className={`giga-maps-app ${className}`}>
      {/* Sidebar - Fixed Left Panel */}
      <div>
        <Sidebar 
          activeLayers={activeLayers}
          onToggleLayer={toggleLayer}
          onToggleAllLayers={toggleAllLayers}
          heatLayerVisible={activeLayers.some(l => l.id === 'heat-index' && l.visible)}
          onToggleHeatLayer={() => toggleLayer('heat-index')}
          onPriorityLevelChange={handlePriorityLevelChange}
        />
      </div>

      {/* Map Container - Main Area */}
      <div className="map-container">
        <div
          ref={mapContainer}
          className="map-canvas"
        />
        
        {/* Map Controls */}
        <MapControls
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onFitBounds={handleFitBounds}
          onToggleStyle={handleToggleStyle}
        />
        
        {/* Slider en el centro inferior */}
        <Slider
          value={sliderValue}
          onChange={handleSliderChange}
          min={0}
          max={100}
          step={1}
          title="Index Value Filter"
          showLabels={true}
        />
        
        {/* Connectivity Filter en la esquina inferior derecha */}
        <ConnectivityFilter
          connected={connectivityFilters.connected}
          notConnected={connectivityFilters.notConnected}
          unknown={connectivityFilters.unknown}
          onChange={handleConnectivityChange}
          connectivityData={connectivityData}
        />
        
        {/* Loading Overlay */}
        {(isLoading || heatLoading || povertyLoading || connectivityLoading) && (
          <div className="loading-overlay">
            <div className="loading-content">
              <div className="loading-spinner"></div>
              <p className="loading-text">
                {isLoading ? 'Loading GIGA ITU...' : 'Loading school data...'}
              </p>
            </div>
          </div>
        )}

        {/* Error Overlay */}
        {(mapError || heatError || povertyError || connectivityError) && (
          <div className="error-overlay">
            <div className="error-content">
              <div className="error-icon">⚠️</div>
              <p className="error-title">
                Unable to load {mapError ? 'map' : 'data'}
              </p>
              <p className="error-message">
                {mapError || heatError || povertyError || connectivityError}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="error-button"
              >
                Reload
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapContainer;