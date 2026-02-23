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
    ['*', ['get', property], 100],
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
    dataPath: '/data/schools_priority_index.geojson',
    property: 'PRIORITY_IDX',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'priority',
    layer: 'school',
    isPriorityLayer: true,
  },
  {
    id: 'optimal-tower-network',
    name: 'Optimal Tower Network Expansion',
    description: 'Priority index for towers based on aggregate factors',
    color: '#8F7E4F',
    dataPath: '/data/towers_optimal.geojson',
    property: 'PriorityIDX_tower_100',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'priority',
    layer: 'tower',
    isPriorityLayer: true,
  },
  {
    id: 'climate-index',
    name: 'Climate Index',
    description: 'Climate index for schools based on extreme factors',
    color: '#B80C09',
    dataPath: '/data/schools_climate_index.geojson',
    property: 'CLIM_IDX',
    visible: true,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'school',
    priorityLevel: 3,
    children: [
      {
        id: 'heat-index',
        name: 'Extreme Heat',
        description: 'Extreme heat conditions',
        color: '#B80C09',
        dataPath: '/data/schools_climate_index.geojson',
        property: 'CLIM_HEAT',
        visible: true,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'climate-index',
      },
      {
        id: 'geo-index',
        name: 'Geological Risk',
        description: 'Risk of geological hazards in school areas',
        color: '#1e40af',
        dataPath: '/data/schools_climate_index.geojson',
        property: 'CLIM_GEO',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'climate-index',
      },
      {
        id: 'shocks-index',
        name: 'Shocks Index',
        description: 'Exposure to various cliamte shocks',
        color: '#9f1239',
        dataPath: '/data/schools_climate_index.geojson',
        property: 'CLIM_GEO',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'climate-index',
      },
      {
        id: 'hydro-index',
        name: 'Hydro Risk',
        description: 'Risk of flooding and water-related hazards',
        color: '#0f766e',
        dataPath: '/data/schools_climate_index.geojson',
        property: 'CLIM_HYDRO',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'climate-index',
      }
    ],
  },
  {
    id: 'poverty-index',
    name: 'Poverty Index',
    description: 'Poverty index for schools based on social factors',
    color: '#6B2B06',
    dataPath: '/data/schools_social_index.geojson',
    property: 'SOCIAL_IDX',
    visible: true,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'school',
    priorityLevel: 3,
    children: [
      {
        id: 'economic-poverty',
        name: 'Economic Poverty',
        description: 'Economic poverty indicators',
        color: '#6B2B06',
        dataPath: '/data/schools_social_index.geojson',
        property: 'PovertyMPI_IDX_100',
        visible: true,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'poverty-index',
      },
      {
        id: 'infrastructure-poverty',
        name: 'Infrastructure Poverty',
        description: 'Lack of basic infrastructure',
        color: '#92400e',
        dataPath: '/data/schools_social_index.geojson',
        property: 'InfrastructurePoverty_school_100',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'poverty-index',
      },
    ],
  },  
  {
    id: 'accessibility-index',
    name: 'Accessibility Index',
    description: 'Accessibility index for schools based on connectivity factors',
    color: '#921C08',
    dataPath: '/data/schools_access_index.geojson',
    property: 'ACCESS_IDX',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'school',
    priorityLevel: 3,
  },
  {
    id: 'existing-towers',
    name: 'Existing Towers',
    description: 'Existing towers index for schools based on current connectivity',
    color: '#524632',
    dataPath: '/data/towers_existing.geojson',
    property: 'ExistingTower_school_100',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'tower',
    priorityLevel: 3,
  }
  
];

// Helper function to flatten layers including children
const flattenLayers = (layers: LayerConfig[]): LayerConfig[] => {
  const flattened: LayerConfig[] = [];
  
  layers.forEach(layer => {
    // Add parent layer
    flattened.push(layer);
    
    // Add children if they exist
    if (layer.children && layer.children.length > 0) {
      flattened.push(...layer.children);
    }
  });
  
  return flattened;
};

// Helper function to find a layer by ID in the flattened structure
const findLayerById = (layers: LayerConfig[], id: string): LayerConfig | undefined => {
  for (const layer of layers) {
    if (layer.id === id) return layer;
    if (layer.children) {
      const found = layer.children.find(child => child.id === id);
      if (found) return found;
    }
  }
  return undefined;
};

const MapContainer: React.FC<MapContainerProps> = ({ className = '' }) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  
  // Estado para controlar las capas visibles (including flattened children)
  const [activeLayers, setActiveLayers] = useState<LayerConfig[]>(() => {
    return flattenLayers(AVAILABLE_LAYERS);
  });
  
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
  const { data: climateData, loading: climateLoading, error: climateError } = 
    useGeoJSON('/data/schools_climate_index.geojson');
  
  const { data: socialData, loading: socialLoading, error: socialError } = 
    useGeoJSON('/data/schools_social_index.geojson');

  const { data: connectivityData, loading: connectivityLoading, error: connectivityError } = 
    useGeoJSON('/data/schools_priority_index.geojson');
  
  const { data: priorityData, loading: priorityLoading, error: priorityError } = 
    useGeoJSON('/data/schools_priority_index.geojson');
  
  const { data: accessData, loading: accessLoading, error: accessError } = 
    useGeoJSON('/data/schools_access_index.geojson');
  
  const { data: towersExistingData, loading: towersExistingLoading, error: towersExistingError } = 
    useGeoJSON('/data/towers_existing.geojson');
  
  const { data: towersOptimalData, loading: towersOptimalLoading, error: towersOptimalError } = 
    useGeoJSON('/data/towers_optimal.geojson');
  
  // Mapa de datos por tipo (incluye parents y children)
  const dataMap: Record<string, any> = {
    'priority-school-index': priorityData,
    'optimal-tower-network': towersOptimalData,
    'climate-index': climateData,
    'heat-index': climateData,
    'geo-index': climateData,
    'shocks-index': climateData,
    'hydro-index': climateData,
    'poverty-index': socialData,
    'economic-poverty': socialData,
    'infrastructure-poverty': socialData,
    'accessibility-index': accessData,
    'existing-towers': towersExistingData,
    'connectivity': connectivityData,
  };

  // Map configuration - usar estilo dinámico
  const mapConfig: MapConfig = {
    style: mapStyles[currentMapStyle],
    center: [35, -18], // Centrado en Mozambique
    zoom: 6,
    attributionControl: false,
  };

  // Toggle para capas individuales con lógica de prioridad y parent-child
  const toggleLayer = (layerId: string) => {
    setActiveLayers(prev => {
      const layer = prev.find(l => l.id === layerId);
      if (!layer) return prev;

      // Si la capa está bloqueada, no hacer nada
      if (layer.lockedBy) return prev;

      const newVisible = !layer.visible;
      let updatedLayers = [...prev];

      // NUEVA LÓGICA: Exclusividad mutua entre padre e hijos
      
      // Si es un child layer
      if (layer.parentId) {
        if (newVisible) {
          // Activando un hijo: desactivar padre y todos los hermanos
          updatedLayers = updatedLayers.map(l => {
            // Desactivar el padre
            if (l.id === layer.parentId) {
              return { ...l, visible: false };
            }
            // Desactivar todos los hermanos (otros children del mismo padre)
            if (l.parentId === layer.parentId && l.id !== layerId) {
              return { ...l, visible: false };
            }
            // Activar el child seleccionado
            if (l.id === layerId) {
              return { ...l, visible: true };
            }
            return l;
          });
        } else {
          // Desactivando un hijo: solo desactivarlo
          updatedLayers = updatedLayers.map(l => 
            l.id === layerId ? { ...l, visible: false } : l
          );
        }
      } 
      // Si es un parent layer con children
      else {
        const layerWithChildren = AVAILABLE_LAYERS.find(l => l.id === layerId);
        if (layerWithChildren && layerWithChildren.children && layerWithChildren.children.length > 0) {
          if (newVisible) {
            // Activando padre: desactivar todos los hijos
            updatedLayers = updatedLayers.map(l => {
              // Activar el padre
              if (l.id === layerId) {
                return { ...l, visible: true };
              }
              // Desactivar todos los children de este padre
              if (layerWithChildren.children!.some(child => child.id === l.id)) {
                return { ...l, visible: false };
              }
              return l;
            });
          } else {
            // Desactivando padre: solo desactivarlo
            updatedLayers = updatedLayers.map(l => 
              l.id === layerId ? { ...l, visible: false } : l
            );
          }
        } else {
          // Capa sin children ni parent: toggle normal
          updatedLayers = updatedLayers.map(l => 
            l.id === layerId ? { ...l, visible: newVisible } : l
          );
        }
      }

      // Si es una Priority Layer
      if (layer.isPriorityLayer) {
        if (newVisible) {
          // Activando Priority Layer
          if (layerId === 'priority-school-index') {
            // Schools Priority: activar y bloquear todas las secondary layers de schools (y sus children)
            updatedLayers = updatedLayers.map(l => {
              if (l.group === 'other' && l.layer === 'school') {
                return { ...l, visible: true, lockedBy: 'priority-school-index' };
              }
              return l;
            });
          } else if (layerId === 'optimal-tower-network') {
            // Towers Priority: activar y bloquear schools + towers (y sus children)
            updatedLayers = updatedLayers.map(l => {
              if (l.id === 'priority-school-index') {
                // Desactivar Schools Priority si estaba activa
                return { ...l, visible: false };
              }
              if ((l.group === 'other' && l.layer === 'school') || 
                  (l.group === 'other' && l.layer === 'tower')) {
                return { ...l, visible: true, lockedBy: 'optimal-tower-network' };
              }
              return l;
            });
          }
        } else {
          // Desactivando Priority Layer: liberar capas bloqueadas (incluye children)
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
            return { ...l, visible: true, lockedBy: 'optimal-tower-network' };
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
    const allData = [climateData, socialData, connectivityData].filter(Boolean);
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

    // Añadir capas para cada dataset (incluyendo children aplanadas)
    flattenLayers(AVAILABLE_LAYERS).forEach(layer => {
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
    const allData = [climateData, socialData, connectivityData].filter(Boolean);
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
  }, [mapLoaded, climateData, socialData, connectivityData, currentMapStyle]);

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
          // Aplicar filtro que muestre puntos con valores >= sliderValue
          // sliderValue = 0 → muestra todos (>= 0)
          // sliderValue = 100 → muestra solo rojos (>= 100)
          map.current!.setFilter(layerId, [
            'all',
            ['has', layer.property],
            ['>=', ['*', ['get', layer.property], 100], sliderValue]
          ] as any);
        }
      });
    
    console.log(`🎚️ Slider value: ${sliderValue}, showing points >= ${sliderValue}`);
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

        // Combinar con filtro de slider existente - multiplicar por 100
        // Filtro: valores >= sliderValue
        const sliderFilter: any = [
          'all',
          ['has', layer.property],
          ['>=', ['*', ['get', layer.property], 100], sliderValue]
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

    console.log(`🔗 Connectivity filters applied with slider >= ${sliderValue}:`, {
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
          heatLayerVisible={activeLayers.some(l => l.id === 'climate-index' && l.visible)}
          onToggleHeatLayer={() => toggleLayer('climate-index')}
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
        {(isLoading || climateLoading || socialLoading || connectivityLoading) && (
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
        {(mapError || climateError || socialError || connectivityError) && (
          <div className="error-overlay">
            <div className="error-content">
              <div className="error-icon">⚠️</div>
              <p className="error-title">
                Unable to load {mapError ? 'map' : 'data'}
              </p>
              <p className="error-message">
                {mapError || climateError || socialError || connectivityError}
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