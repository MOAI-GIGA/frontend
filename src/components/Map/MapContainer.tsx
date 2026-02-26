import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import { useGeoJSON } from '../../hooks';
import { Sidebar, Slider, MapControls, ConnectivityFilter, LoaderModal } from '../UI';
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

// Lista de combinaciones de archivos priority que realmente existen
// Lista de combinaciones de archivos priority que realmente existen
const AVAILABLE_PRIORITY_FILES = [
  // Sin children (parent levels < 5)
  'cli3_soc3_acc3',
  'cli3_soc3_acc5',
  'cli3_soc5_acc3',
  'cli5_soc3_acc3',
  // Con child priorities (parent = 5, children = 3)
  'cli3_soc3_acc5_hea3_pow3_roa3',  // access=5
  'cli3_soc5_acc3_pov3_nut3',        // social=5
  'cli5_soc3_acc3_hea3_geo3_sho3_hyd3' // climate=5
];

// Lista de combinaciones de archivos de torres que existen (K50 y K200)
const AVAILABLE_TOWER_PRIORITY_FILES = [
  'K50_cli3_soc3_acc3',
  'K50_cli3_soc3_acc5',
  'K50_cli3_soc5_acc3',
  'K50_cli5_soc3_acc3',
  'K200_cli3_soc3_acc3',
  'K200_cli3_soc3_acc5',
  'K200_cli3_soc5_acc3',
  'K200_cli5_soc3_acc3',
  // Con child priorities (climate = 5)
  'K50_cli5_soc3_acc3_hea3_geo3_sho3_hyd5',
  'K50_cli5_soc3_acc3_hea3_geo3_sho5_hyd3',
  'K50_cli5_soc3_acc3_hea3_geo5_sho3_hyd3',
  'K50_cli5_soc3_acc3_hea5_geo3_sho3_hyd3',
  'K200_cli5_soc3_acc3_hea3_geo3_sho3_hyd5',
  'K200_cli5_soc3_acc3_hea3_geo3_sho5_hyd3',
  'K200_cli5_soc3_acc3_hea3_geo5_sho3_hyd3',
  'K200_cli5_soc3_acc3_hea5_geo3_sho3_hyd3'
];

// Capas disponibles
const AVAILABLE_LAYERS: LayerConfig[] = [
  {
    id: 'priority-school-index',
    name: 'Priority School Index',
    description: 'Priority index for schools based on aggregate factors',
    color: '#72311D',
    dataPath: '/data/priority_school/schools_priority_index_cli3_soc3_acc3.geojson',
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
    color: '#ffffff89',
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
        property: 'HEAT_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'climate-index',
        abbreviation: 'hea',
      },
      {
        id: 'geo-index',
        name: 'Geological Risk',
        description: 'Risk of geological hazards in school areas',
        color: '#1e40af',
        dataPath: '/data/schools_climate_index.geojson',
        property: 'GEO_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'climate-index',
        abbreviation: 'geo',
      },
      {
        id: 'shocks-index',
        name: 'Shocks Index',
        description: 'Exposure to various cliamte shocks',
        color: '#9f1239',
        dataPath: '/data/schools_climate_index.geojson',
        property: 'SHOCK_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'climate-index',
        abbreviation: 'sho',
      },
      {
        id: 'hydro-index',
        name: 'Hydro Risk',
        description: 'Risk of flooding and water-related hazards',
        color: '#0f766e',
        dataPath: '/data/schools_climate_index.geojson',
        property: 'HYDRO_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'climate-index',
        abbreviation: 'hyd',
      }
    ],
  },
  {
    id: 'social-index',
    name: 'Social Index',
    description: 'Social index for schools based on social factors',
    color: '#6B2B06',
    dataPath: '/data/schools_social_index.geojson',
    property: 'SOCIAL_IDX',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'school',
    priorityLevel: 3,
    children: [
      {
        id: 'poverty-index',
        name: 'Poverty Index',
        description: 'Poverty index for schools based on economic factors',
        color: '#6B2B06',
        dataPath: '/data/schools_social_index.geojson',
        property: 'POVERTY_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'social-index',
        abbreviation: 'pov',
      },
      {
        id: 'nutritional-index',
        name: 'Nutritional Index',
        description: 'Nutritional status of citizens around schools',
        color: '#92400e',
        dataPath: '/data/schools_social_index.geojson',
        property: 'NUTRI_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'social-index',
        abbreviation: 'nut',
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
    children: [
      {
        id: 'health-index',
        name: 'Health Index',
        description: 'Health index for schools based on health proximity and access to healthcare',
        color: '#059669',
        dataPath: '/data/schools_access_index.geojson',
        property: 'HEALTH_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'accessibility-index',
        abbreviation: 'hea',
      },
      {
        id: 'power-index',
        name: 'Power Index',
        description: 'Power index for schools based on access to electricity',
        color: '#7c2d12',
        dataPath: '/data/schools_access_index.geojson',
        property: 'POWER_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'accessibility-index',
        abbreviation: 'pow',
      },
      {
        id: 'road-index',
        name: 'Road Accessibility Index',
        description: 'Road accessibility index for schools based on proximity to roads and transportation infrastructure',
        color: '#047857',
        dataPath: '/data/schools_access_index.geojson',
        property: 'ROAD_IDX',
        visible: false,
        minValue: 0,
        maxValue: 100,
        group: 'other',
        layer: 'school',
        priorityLevel: 3,
        parentId: 'accessibility-index',
        abbreviation: 'roa',
      },
    ],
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
    isIndependent: true,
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

const MapContainer: React.FC<MapContainerProps> = ({ className = '' }) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const loadStartTime = useRef<number>(Date.now());
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  
  // Estado para controlar las capas visibles (including flattened children)
  const [activeLayers, setActiveLayers] = useState<LayerConfig[]>(() => {
    return flattenLayers(AVAILABLE_LAYERS);
  });
  
  // Estado para el valor del slider - INICIAR EN 0 (mostrar todos los puntos)
  const [sliderValue, setSliderValue] = useState<number>(0);

  // Estado para niveles de prioridad de capas secundarias
  const [priorityLevels, setPriorityLevels] = useState({
    climate: 3,
    social: 3,
    access: 3
  });

  // Estado para child priorities (solo se usan cuando parent = 5)
  const [childPriorities, setChildPriorities] = useState({
    heat: 3,
    geo: 3,
    shocks: 3,
    hydro: 3,
    poverty: 3,
    nutritional: 3,
    health: 3,
    power: 3,
    road: 3
  });

  // Estado para K value de torres (50 o 200 km)
  const [towerKValue, setTowerKValue] = useState<50 | 200>(50);

  // Estado para mostrar loader al cambiar prioridades
  const [isLoadingPriority, setIsLoadingPriority] = useState(false);

  // Estado para path dinámico de priority data - inicializar con los niveles por defecto (3,3,3)
  const [priorityPath, setPriorityPath] = useState('/data/priority_school/schools_priority_index_cli3_soc3_acc3.geojson');
  const [towersPriorityPath, setTowersPriorityPath] = useState('/data/priority_tower/optimal_towers_K50_cli3_soc3_acc3_EPSG4326.geojson');

  // Estado para filtros de conectividad
  const [connectivityFilters, setConnectivityFilters] = useState({
    connected: true,
    notConnected: true,
    unknown: true,
  });

  // Estado para filtros de electricity availability
  const [electricityFilters, setElectricityFilters] = useState({
    electricityConnected: true,
    electricityNotConnected: true,
    electricityUnknown: true,
  });

  // Estado para filtros de education level
  const [educationFilters, setEducationFilters] = useState<{ [key: string]: boolean }>({});
  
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
    useGeoJSON('/data/priority_school/schools_priority_index_cli3_soc3_acc3.geojson');
  
  // Cargar priority data dinámicamente basado en niveles seleccionados
  const { data: priorityData } = 
    useGeoJSON(priorityPath);
  
  const { data: towersOptimalData } = 
    useGeoJSON(towersPriorityPath);
  
  const { data: accessData } = 
    useGeoJSON('/data/schools_access_index.geojson');
  
  const { data: towersExistingData } = 
    useGeoJSON('/data/towers_existing.geojson');

  // Función para generar path dinámico basado en niveles de prioridad (incluyendo children cuando parent = 5)
  const generatePriorityPath = useCallback((
    climate: number, 
    social: number, 
    access: number, 
    type: 'schools' | 'towers', 
    kValue: 50 | 200 = 50,
    childPriorities?: {
      heat?: number;
      geo?: number;
      shocks?: number;
      hydro?: number;
      poverty?: number;
      nutritional?: number;
      health?: number;
      power?: number;
      road?: number;
    }
  ) => {
    if (type === 'schools') {
      let combination = `cli${climate}_soc${social}_acc${access}`;
      
      // Si algún padre tiene prioridad 5, agregar las prioridades de los hijos
      if (climate === 5 && childPriorities) {
        combination += `_hea${childPriorities.heat || 3}_geo${childPriorities.geo || 3}_sho${childPriorities.shocks || 3}_hyd${childPriorities.hydro || 3}`;
      }
      if (social === 5 && childPriorities) {
        combination += `_pov${childPriorities.poverty || 3}_nut${childPriorities.nutritional || 3}`;
      }
      if (access === 5 && childPriorities) {
        combination += `_hea${childPriorities.health || 3}_pow${childPriorities.power || 3}_roa${childPriorities.road || 3}`;
      }
      
      // Verificar si el archivo existe en la lista de archivos disponibles
      if (AVAILABLE_PRIORITY_FILES.includes(combination)) {
        return `/data/priority_school/schools_priority_index_${combination}.geojson`;
      } else {
        // Si no existe, usar el archivo por defecto
        console.warn(`Priority combination ${combination} not available, using default`);
        return '/data/priority_school/schools_priority_index_cli3_soc3_acc3.geojson';
      }
    } else {
      // Torres: generar path con K value y niveles de prioridad
      let combination = `K${kValue}_cli${climate}_soc${social}_acc${access}`;
      
      // Si algún padre tiene prioridad 5, agregar las prioridades de los hijos
      if (climate === 5 && childPriorities) {
        combination += `_hea${childPriorities.heat || 3}_geo${childPriorities.geo || 3}_sho${childPriorities.shocks || 3}_hyd${childPriorities.hydro || 3}`;
      }
      if (social === 5 && childPriorities) {
        combination += `_pov${childPriorities.poverty || 3}_nut${childPriorities.nutritional || 3}`;
      }
      if (access === 5 && childPriorities) {
        combination += `_hea${childPriorities.health || 3}_pow${childPriorities.power || 3}_roa${childPriorities.road || 3}`;
      }
      
      // Verificar si el archivo existe
      if (AVAILABLE_TOWER_PRIORITY_FILES.includes(combination)) {
        return `/data/priority_tower/optimal_towers_${combination}_EPSG4326.geojson`;
      } else {
        // Si no existe, usar el archivo por defecto K50 con niveles 3,3,3
        console.warn(`Tower priority combination ${combination} not available, using default`);
        return '/data/priority_tower/optimal_towers_K50_cli3_soc3_acc3_EPSG4326.geojson';
      }
    }
  }, []);
  
  // Mapa de datos por tipo (incluye parents y children)
  const dataMap: Record<string, any> = {
    'priority-school-index': priorityData,
    'optimal-tower-network': towersOptimalData,
    'climate-index': climateData,
    'heat-index': climateData,
    'geo-index': climateData,
    'shocks-index': climateData,
    'hydro-index': climateData,
    'social-index': socialData,
    'poverty-index': socialData,
    'nutritional-index': socialData,
    'accessibility-index': accessData,
    'health-index': accessData,
    'power-index': accessData,
    'road-index': accessData,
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

  // Función para calcular distancia haversine entre dos puntos geográficos (en metros)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Radio de la Tierra en metros
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distancia en metros
  };

  // Función para calcular qué escuelas están cubiertas por torres prioritarias
  const calculateCoveredSchools = useMemo(() => {
    if (!priorityData?.features || !towersOptimalData?.features) {
      console.log('Cannot calculate covered schools - missing data:', {
        hasSchools: !!priorityData?.features,
        hasTowers: !!towersOptimalData?.features
      });
      return new Set<string>();
    }

    const coveredSchoolIds = new Set<string>();

    // Para cada escuela
    priorityData.features.forEach((school: any) => {
      const schoolLon = school.geometry.coordinates[0];
      const schoolLat = school.geometry.coordinates[1];
      const schoolId = school.properties.school_id_giga;

      // Verificar si está dentro del radio de alguna torre
      towersOptimalData.features.forEach((tower: any) => {
        const towerLon = tower.geometry.coordinates[0];
        const towerLat = tower.geometry.coordinates[1];
        const towerRadius = tower.properties.R_m; // Radio en metros

        const distance = calculateDistance(schoolLat, schoolLon, towerLat, towerLon);

        if (distance <= towerRadius) {
          coveredSchoolIds.add(schoolId);
        }
      });
    });

    console.log(`Covered schools calculated: ${coveredSchoolIds.size} out of ${priorityData.features.length} total schools`);
    console.log(`Total towers: ${towersOptimalData.features.length}`);
    return coveredSchoolIds;
  }, [priorityData, towersOptimalData]);

  // Toggle para capas individuales con lógica de prioridad y parent-child
  const toggleLayer = (layerId: string) => {
    setActiveLayers(prev => {
      const layer = prev.find(l => l.id === layerId);
      if (!layer) return prev;

      // NUEVA VERIFICACIÓN: Si es una capa secundaria (no priority, no independiente)
      // y hay alguna priority layer activa, no permitir el toggle
      if (!layer.isPriorityLayer && !layer.isIndependent && layer.group === 'other') {
        const anyPriorityActive = prev.some(l => l.isPriorityLayer && l.visible);
        if (anyPriorityActive) {
          console.log(`Cannot toggle ${layerId}: priority layer is active`);
          return prev; // No permitir toggle si hay priority active
        }
      }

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
            // Schools Priority: SOLO mostrar priority layer, desactivar y bloquear todas las secondary layers de schools (excepto independientes)
            updatedLayers = updatedLayers.map(l => {
              if (l.group === 'other' && l.layer === 'school' && !l.isIndependent) {
                return { ...l, visible: false, lockedBy: 'priority-school-index' };
              }
              return l;
            });
          } else if (layerId === 'optimal-tower-network') {
            // Towers Priority: Activar AMBAS priority layers y bloquear secondary layers
            updatedLayers = updatedLayers.map(l => {
              // Activar también Priority School Index
              if (l.id === 'priority-school-index') {
                return { ...l, visible: true };
              }
              // Bloquear todas las capas secundarias (excepto independientes)
              if (((l.group === 'other' && l.layer === 'school') || 
                   (l.group === 'other' && l.layer === 'tower')) && !l.isIndependent) {
                return { ...l, visible: false, lockedBy: 'optimal-tower-network' };
              }
              return l;
            });
          }
        } else {
          // Desactivando Priority Layer: verificar si hay otra priority layer activa
          const otherPriorityActive = updatedLayers.find(
            l => l.isPriorityLayer && l.id !== layerId && l.visible
          );

          if (otherPriorityActive) {
            // Hay otra priority layer activa: re-bloquear las capas con esa priority layer
            updatedLayers = updatedLayers.map(l => {
              // Liberar las que estaban bloqueadas por la layer que estamos desactivando
              if (l.lockedBy === layerId) {
                // Determinar qué capas deben seguir bloqueadas por la otra priority layer
                if (otherPriorityActive.id === 'priority-school-index') {
                  // Si priority-school-index sigue activa, bloquear capas de school
                  if (l.group === 'other' && l.layer === 'school' && !l.isIndependent) {
                    return { ...l, lockedBy: 'priority-school-index' };
                  }
                } else if (otherPriorityActive.id === 'optimal-tower-network') {
                  // Si optimal-tower-network sigue activa, bloquear todas las secundarias
                  if (((l.group === 'other' && l.layer === 'school') || 
                       (l.group === 'other' && l.layer === 'tower')) && !l.isIndependent) {
                    return { ...l, lockedBy: 'optimal-tower-network' };
                  }
                }
                // Si no aplica, liberar
                return { ...l, lockedBy: undefined };
              }
              return l;
            });
          } else {
            // No hay otra priority layer activa: liberar todas las capas bloqueadas
            updatedLayers = updatedLayers.map(l => {
              if (l.lockedBy === layerId) {
                return { ...l, lockedBy: undefined };
              }
              return l;
            });
          }
        }
      }

      return updatedLayers;
    });
  };

  // Toggle para todas las capas SECUNDARIAS PADRE (no children, no priority)
  const toggleAllLayers = (visible: boolean) => {
    setActiveLayers(prev => {
      // Si se intenta activar y hay alguna priority layer activa, no hacer nada
      if (visible) {
        const anyPriorityActive = prev.some(l => l.isPriorityLayer && l.visible);
        if (anyPriorityActive) {
          console.log('Cannot toggle all layers: priority layer is active');
          return prev; // No permitir toggle all si hay priority active
        }
      }
      
      return prev.map(layer => {
        // Solo afectar capas secundarias PADRE (group === 'other' y sin parentId)
        if (layer.group === 'other' && !layer.parentId) {
          // Si la capa está bloqueada por una priority layer, no se puede activar
          if (visible && layer.lockedBy) {
            return layer; // Mantener bloqueada
          }
          return { ...layer, visible };
        }
        // No tocar las priority layers ni los children
        return layer;
      });
    });
  };

  // Actualizar valor del slider
  const handleSliderChange = (value: number) => {
    setSliderValue(value);
  };

  // Actualizar filtros de conectividad
  const handleConnectivityChange = (filters: { connected: boolean; notConnected: boolean; unknown: boolean }) => {
    setConnectivityFilters(filters);
    console.log('Connectivity filters updated:', filters);
  };

  // Actualizar filtros de electricity
  const handleElectricityChange = (filters: { electricityConnected: boolean; electricityNotConnected: boolean; electricityUnknown: boolean }) => {
    setElectricityFilters(filters);
    console.log('Electricity filters updated:', filters);
  };

  // Actualizar filtros de education level
  const handleEducationChange = (filters: { [key: string]: boolean }) => {
    setEducationFilters(filters);
    console.log('Education filters updated:', filters);
  };

  // Manejar cambio de nivel de prioridad
  const handlePriorityLevelChange = useCallback((layerId: string, level: 1 | 2 | 3 | 4 | 5) => {
    setActiveLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, priorityLevel: level } : layer
    ));
    
    // Mapear layer ID a tipo de prioridad
    let priorityType: 'climate' | 'social' | 'access' | null = null;
    if (layerId === 'climate-index') priorityType = 'climate';
    else if (layerId === 'social-index') priorityType = 'social';
    else if (layerId === 'accessibility-index') priorityType = 'access';
    
    // Si es una capa secundaria, actualizar niveles y paths
    if (priorityType) {
      // Mostrar loader
      setIsLoadingPriority(true);
      
      // Actualizar niveles de prioridad
      setPriorityLevels(prev => {
        const newLevels = { ...prev, [priorityType!]: level };
        
        // Generar nuevos paths con un pequeño delay para mostrar el loader
        setTimeout(() => {
          // Solo incluir child priorities si el parent correspondiente tiene nivel 5
          const childPrioritiesForPath = {
            heat: newLevels.climate === 5 ? childPriorities.heat : undefined,
            geo: newLevels.climate === 5 ? childPriorities.geo : undefined,
            shocks: newLevels.climate === 5 ? childPriorities.shocks : undefined,
            hydro: newLevels.climate === 5 ? childPriorities.hydro : undefined,
            poverty: newLevels.social === 5 ? childPriorities.poverty : undefined,
            nutritional: newLevels.social === 5 ? childPriorities.nutritional : undefined,
            health: newLevels.access === 5 ? childPriorities.health : undefined,
            power: newLevels.access === 5 ? childPriorities.power : undefined,
            road: newLevels.access === 5 ? childPriorities.road : undefined,
          };
          
          const newSchoolsPath = generatePriorityPath(
            newLevels.climate, 
            newLevels.social, 
            newLevels.access, 
            'schools',
            50,
            childPrioritiesForPath
          );
          const newTowersPath = generatePriorityPath(
            newLevels.climate, 
            newLevels.social, 
            newLevels.access, 
            'towers', 
            towerKValue,
            childPrioritiesForPath
          );
          
          // Solo actualizar si el path cambió
          if (newSchoolsPath !== priorityPath) {
            setPriorityPath(newSchoolsPath);
            console.log(`Priority level for ${layerId} set to ${level}`);
            console.log(`New schools path: ${newSchoolsPath}`);
          } else {
            console.log(`Priority combination not available, keeping default file`);
          }
          
          // Actualizar path de torres con K value
          if (newTowersPath !== towersPriorityPath) {
            setTowersPriorityPath(newTowersPath);
            console.log(`Towers path updated: ${newTowersPath}`);
          }
          
          // Ocultar loader después de 500ms
          setTimeout(() => setIsLoadingPriority(false), 500);
        }, 100);
        
        return newLevels;
      });
    }
  }, [generatePriorityPath, priorityPath, towersPriorityPath, towerKValue, childPriorities]);

  // Manejar cambio de nivel de prioridad para CHILD layers
  const handleChildPriorityChange = useCallback((layerId: string, level: 1 | 2 | 3 | 4 | 5) => {
    setActiveLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, priorityLevel: level } : layer
    ));
    
    // Mapear child layer ID a child priority type
    const childPriorityMap: Record<string, keyof typeof childPriorities> = {
      'heat-index': 'heat',
      'geo-index': 'geo',
      'shocks-index': 'shocks',
      'hydro-index': 'hydro',
      'poverty-index': 'poverty',
      'nutritional-index': 'nutritional',
      'health-index': 'health',
      'power-index': 'power',
      'road-index': 'road',
    };
    
    const childType = childPriorityMap[layerId];
    
    if (childType) {
      setIsLoadingPriority(true);
      
      setChildPriorities(prev => {
        const newChildPriorities = { ...prev, [childType]: level };
        
        // Generar nuevos paths con child priorities
        setTimeout(() => {
          const childPrioritiesForPath = {
            heat: priorityLevels.climate === 5 ? newChildPriorities.heat : undefined,
            geo: priorityLevels.climate === 5 ? newChildPriorities.geo : undefined,
            shocks: priorityLevels.climate === 5 ? newChildPriorities.shocks : undefined,
            hydro: priorityLevels.climate === 5 ? newChildPriorities.hydro : undefined,
            poverty: priorityLevels.social === 5 ? newChildPriorities.poverty : undefined,
            nutritional: priorityLevels.social === 5 ? newChildPriorities.nutritional : undefined,
            health: priorityLevels.access === 5 ? newChildPriorities.health : undefined,
            power: priorityLevels.access === 5 ? newChildPriorities.power : undefined,
            road: priorityLevels.access === 5 ? newChildPriorities.road : undefined,
          };
          
          const newSchoolsPath = generatePriorityPath(
            priorityLevels.climate,
            priorityLevels.social,
            priorityLevels.access,
            'schools',
            50,
            childPrioritiesForPath
          );
          
          const newTowersPath = generatePriorityPath(
            priorityLevels.climate,
            priorityLevels.social,
            priorityLevels.access,
            'towers',
            towerKValue,
            childPrioritiesForPath
          );
          
          if (newSchoolsPath !== priorityPath) {
            setPriorityPath(newSchoolsPath);
            console.log(`Child priority for ${layerId} set to ${level}`);
            console.log(`New schools path: ${newSchoolsPath}`);
          }
          
          if (newTowersPath !== towersPriorityPath) {
            setTowersPriorityPath(newTowersPath);
            console.log(`New towers path: ${newTowersPath}`);
          }
          
          setTimeout(() => setIsLoadingPriority(false), 500);
        }, 100);
        
        return newChildPriorities;
      });
    }
  }, [generatePriorityPath, priorityPath, towersPriorityPath, towerKValue, priorityLevels, childPriorities]);

  // Manejar cambio de K value para torres
  const handleTowerKValueChange = useCallback((kValue: 50 | 200) => {
    setTowerKValue(kValue);
    setIsLoadingPriority(true);
    
    // Generar nuevo path con K value
    setTimeout(() => {
      const childPrioritiesForPath = {
        heat: priorityLevels.climate === 5 ? childPriorities.heat : undefined,
        geo: priorityLevels.climate === 5 ? childPriorities.geo : undefined,
        shocks: priorityLevels.climate === 5 ? childPriorities.shocks : undefined,
        hydro: priorityLevels.climate === 5 ? childPriorities.hydro : undefined,
        poverty: priorityLevels.social === 5 ? childPriorities.poverty : undefined,
        nutritional: priorityLevels.social === 5 ? childPriorities.nutritional : undefined,
        health: priorityLevels.access === 5 ? childPriorities.health : undefined,
        power: priorityLevels.access === 5 ? childPriorities.power : undefined,
        road: priorityLevels.access === 5 ? childPriorities.road : undefined,
      };
      
      const newTowersPath = generatePriorityPath(
        priorityLevels.climate,
        priorityLevels.social,
        priorityLevels.access,
        'towers',
        kValue,
        childPrioritiesForPath
      );
      
      setTowersPriorityPath(newTowersPath);
      console.log(`Tower K value changed to ${kValue}km`);
      console.log(`New towers path: ${newTowersPath}`);
      
      // Ocultar loader después de 500ms
      setTimeout(() => setIsLoadingPriority(false), 500);
    }, 100);
  }, [generatePriorityPath, priorityLevels, childPriorities]);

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
        console.log('Map loaded successfully');
        
        // Crear icono SVG de torre más visible
        const towerSvg = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="100" height="120" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
  
  <path d="M 30 20 A 25 25 0 0 0 30 50" />
  <path d="M 22 12 A 35 35 0 0 0 22 58" />
  
  <path d="M 70 20 A 25 25 0 0 1 70 50" />
  <path d="M 78 12 A 35 35 0 0 1 78 58" />
  
  <circle cx="50" cy="35" r="5" />
  
  <line x1="50" y1="40" x2="30" y2="105" />
  <line x1="50" y1="40" x2="70" y2="105" />
  
  <line x1="43" y1="60" x2="57" y2="60" />
  <line x1="38" y1="75" x2="62" y2="75" />
  
  <line x1="33" y1="90" x2="67" y2="105" />
  <line x1="67" y1="90" x2="33" y2="105" />

</svg>
        `;
        
        // Convertir SVG de torre a imagen
        const towerImg = new Image(32, 32);
        
        // SVG de casa (monocromático en negro para usar con SDF y icon-color)
        const houseSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" fill="none" stroke="#000000" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M 20 90 L 20 40 L 50 15 L 80 40 L 80 90 Z" />
  <line x1="10" y1="90" x2="90" y2="90" />
  <rect x="42" y="65" width="16" height="25" />
  <line x1="50" y1="65" x2="50" y2="90" />
  <rect x="28" y="48" width="10" height="10" />
  <rect x="28" y="65" width="10" height="10" />
  <rect x="62" y="48" width="10" height="10" />
  <rect x="62" y="65" width="10" height="10" />
  <line x1="50" y1="15" x2="50" y2="0" />
  <path d="M 50 0 L 70 5 L 50 10" fill="#000000" stroke="none" />
</svg>
        `;
        
        // Convertir SVG de casa a imagen
        const houseImg = new Image(32, 32);
        
        let towerLoaded = false;
        let houseLoaded = false;
        
        const checkBothLoaded = () => {
          if (towerLoaded && houseLoaded) {
            // Asegurar que el loader se muestre al menos 2 segundos
            const elapsedTime = Date.now() - loadStartTime.current;
            const remainingTime = Math.max(0, 2000 - elapsedTime);
            
            setTimeout(() => {
              setIsLoading(false);
              setMapError(null);
              setMapLoaded(true);
            }, remainingTime);
          }
        };
        
        towerImg.onload = () => {
          if (map.current) {
            map.current.addImage('tower-icon', towerImg);
            console.log('Tower icon loaded successfully');
            towerLoaded = true;
            checkBothLoaded();
          }
        };
        
        towerImg.onerror = (e) => {
          console.error('Failed to load tower icon:', e);
          towerLoaded = true;
          checkBothLoaded();
        };
        
        houseImg.onload = () => {
          if (map.current) {
            // Añadir como SDF (Signed Distance Field) para permitir colorear el icono dinámicamente
            map.current.addImage('house-icon', houseImg, { sdf: true });
            console.log('House icon loaded successfully as SDF (colorable)');
            houseLoaded = true;
            checkBothLoaded();
          }
        };
        
        houseImg.onerror = (e) => {
          console.error('Failed to load house icon:', e);
          houseLoaded = true;
          checkBothLoaded();
        };
        
        towerImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(towerSvg);
        houseImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(houseSvg);
      });

      map.current.on('error', (e) => {
        console.error('Map error:', e);
        setMapError('Error loading map. Please check your connection.');
        setIsLoading(false);
      });

      window.addEventListener('resize', () => map.current?.resize());

      return () => {
        window.removeEventListener('resize', () => map.current?.resize());
        map.current?.remove();
      };
    } catch (error) {
      console.error('Failed to initialize map:', error);
      setMapError('Failed to initialize map');
      setIsLoading(false);
    }
  }, []);

  // Efecto para cambiar estilo del mapa
  useEffect(() => {
    if (!map.current) return;
    
    map.current.setStyle(mapStyles[currentMapStyle]);
    console.log(`Map style changed to: ${currentMapStyle === 0 ? 'Dark' : currentMapStyle === 1 ? 'Light' : 'Streets'}`);
  }, [currentMapStyle]);

  // Efecto para añadir capas cuando el mapa y datos estén listos
  useEffect(() => {
    if (!mapLoaded || !map.current) return;

    // Añadir capas para cada dataset (incluyendo children aplanadas)
    flattenLayers(AVAILABLE_LAYERS).forEach(layer => {
      const data = dataMap[layer.id as keyof typeof dataMap];
      if (!data) return;
      
      if (layer.id === 'existing-towers') {
        console.log('Processing existing-towers layer');
        console.log('  - Data features:', data.features?.length);
        console.log('  - Icon exists:', map.current!.hasImage('tower-icon'));
        if (data.features?.length > 0) {
          console.log('  - First feature:', data.features[0]);
        }
      }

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

        // Para existing-towers y optimal-tower-network, crear una capa de símbolos con el icono de torre
        if (layer.id === 'existing-towers' || layer.id === 'optimal-tower-network') {
          // Primero agregar capa de círculos para área de cobertura (solo para optimal-tower-network)
          if (layer.id === 'optimal-tower-network') {
            map.current!.addLayer({
              id: `${layerId}-coverage`,
              type: 'circle',
              source: sourceId,
              paint: {
                // Radio del círculo basado en R_m y zoom
                // Fórmula aproximada: pixels = metros / metersPerPixel
                // Radio aumentado para mejor representación visual de cobertura
                'circle-radius': [
                  'interpolate',
                  ['exponential', 2],
                  ['zoom'],
                  // A zoom 8, 4000m ≈ 13px, 2000m ≈ 6.5px, 1000m ≈ 3.3px
                  8, ['/', ['get', 'R_m'], 305],
                  // A zoom 10, 4000m ≈ 52px, 2000m ≈ 26px, 1000m ≈ 13px
                  10, ['/', ['get', 'R_m'], 76],
                  // A zoom 12, 4000m ≈ 210px, 2000m ≈ 105px, 1000m ≈ 52px
                  12, ['/', ['get', 'R_m'], 19],
                  // A zoom 14, 4000m ≈ 840px, 2000m ≈ 420px, 1000m ≈ 210px
                  14, ['/', ['get', 'R_m'], 4.75]
                ],
                'circle-color': '#cacaca',
                'circle-opacity': 0.15,
                'circle-stroke-width': 2,
                'circle-stroke-color': '#4a4a4a',
                'circle-stroke-opacity': 0.6,
              },
              layout: {
                visibility: layer.visible ? 'visible' : 'none'
              }
            });
            
            console.log(`Added coverage area layer for: ${layer.name}`);
          }
          
          // Luego agregar capa de iconos de torre encima
          map.current!.addLayer({
            id: layerId,
            type: 'symbol',
            source: sourceId,
            layout: {
              'icon-image': 'tower-icon',
              // Iconos más pequeños en zoom out, más grandes en zoom in
              'icon-size': [
                'interpolate',
                ['linear'],
                ['zoom'],
                1, 0.15,   // Muy pequeño en zoom 1
                5, 0.25,   // Pequeño en zoom 5
                8, 0.4,    // Mediano en zoom 8
                10, 0.6,   // Grande en zoom 10
                15, 0.85   // Muy grande en zoom 15
              ],
              'icon-allow-overlap': true,
              'icon-ignore-placement': true,
              'visibility': layer.visible ? 'visible' : 'none'
            },
            paint: {
              'icon-opacity': 1
            }
          });

          console.log(`Added layer: ${layer.name} with tower icons`);
          console.log(`  - Layer ID: ${layerId}`);
          console.log(`  - Source ID: ${sourceId}`);
          console.log(`  - Initial visibility: ${layer.visible ? 'visible' : 'none'}`);
        } else {
          // Para otras capas, añadir capa con colores basados en el índice
          const colorExpression = getColorExpression(layer.property);
          
          if (layer.id === 'priority-school-index') {
            console.log(`Priority School Index color setup:`);
            console.log(`  - Property: ${layer.property}`);
            console.log(`  - Color expression:`, colorExpression);
          }
          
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
              'circle-color': colorExpression as any,
              'circle-opacity': 0.9,
              'circle-stroke-width': 0.5,
              'circle-stroke-color': colorExpression as any,
              'circle-stroke-opacity': 0.2,
            },
            layout: {
              visibility: layer.visible ? 'visible' : 'none'
            }
          });

          console.log(`Added layer: ${layer.name} with color scaling`);
          
          // Si es la capa de escuelas prioritarias, preparar capa de escuelas cubiertas
          if (layer.id === 'priority-school-index') {
            const coveredSourceId = `${layerId}-covered-source`;
            const coveredLayerId = `${layerId}-covered`;
            
            console.log(`🏠 Creating covered schools layer:`, {
              sourceId: coveredSourceId,
              layerId: coveredLayerId,
              hasHouseIcon: map.current!.hasImage('house-icon')
            });
            
            // Crear fuente y capa vacías inicialmente
            if (!map.current!.getSource(coveredSourceId)) {
              // Obtener expresión de color basada en el índice de prioridad
              const colorExpression = getColorExpression(layer.property);
              
              map.current!.addSource(coveredSourceId, {
                type: 'geojson',
                data: {
                  type: 'FeatureCollection',
                  features: []
                },
                cluster: false,
              });
              
              map.current!.addLayer({
                id: coveredLayerId,
                type: 'symbol',
                source: coveredSourceId,
                layout: {
                  'icon-image': 'house-icon',
                  'icon-size': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    1, 0.22,
                    5, 0.32,
                    8, 0.48,
                    10, 0.68,
                    15, 0.95
                  ],
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true,
                  'visibility': 'none'
                },
                paint: {
                  'icon-opacity': 1,
                  'icon-color': colorExpression as any // Color dinámico basado en prioridad
                }
              }, layerId); // Agregar la capa justo después de la capa de escuelas para que aparezca encima
              
              console.log(`✅ Covered schools layer created with dynamic coloring`);
            }
          }
        }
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
  }, [mapLoaded, climateData, socialData, connectivityData, priorityData, towersOptimalData, accessData, towersExistingData, currentMapStyle, calculateCoveredSchools]);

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
      
      // También controlar capa de cobertura para optimal-tower-network
      if (layer.id === 'optimal-tower-network') {
        const coverageLayerId = `${layerId}-coverage`;
        if (map.current!.getLayer(coverageLayerId)) {
          map.current!.setLayoutProperty(
            coverageLayerId,
            'visibility',
            layer.visible ? 'visible' : 'none'
          );
        }
      }
      
      // También controlar capa de escuelas cubiertas para priority-school-index
      if (layer.id === 'priority-school-index') {
        const coveredLayerId = `${layerId}-covered`;
        if (map.current!.getLayer(coveredLayerId)) {
          // Mostrar escuelas cubiertas solo si tanto la capa de escuelas como la de torres están visibles
          const towersLayer = activeLayers.find(l => l.id === 'optimal-tower-network');
          const showCovered = layer.visible && towersLayer?.visible;
          
          console.log(`🏠 Covered schools visibility check:`, {
            layerId: coveredLayerId,
            schoolsVisible: layer.visible,
            towersVisible: towersLayer?.visible,
            showCovered
          });
          
          map.current!.setLayoutProperty(
            coveredLayerId,
            'visibility',
            showCovered ? 'visible' : 'none'
          );
          console.log(`Covered schools layer ${showCovered ? '✅ VISIBLE' : '❌ HIDDEN'}`);
        } else {
          console.log(`⚠️ Covered layer ${coveredLayerId} not found`);
        }
      }
    });
  }, [activeLayers]);

  // Efecto para actualizar datos de escuelas cubiertas cuando cambie el cálculo
  useEffect(() => {
    if (!map.current || !mapLoaded) {
      console.log('Cannot update covered schools layer:', {
        hasMap: !!map.current,
        mapLoaded
      });
      return;
    }

    const coveredSourceId = 'priority-school-index-layer-covered-source';
    const source = map.current.getSource(coveredSourceId) as maplibregl.GeoJSONSource;
    
    if (!source) {
      console.log('Covered schools source not found yet');
      return;
    }
    
    if (source && priorityData?.features) {
      const coveredSchoolsData: any = {
        type: 'FeatureCollection',
        features: priorityData.features.filter((school: any) => {
          const schoolId = school.properties.school_id_giga;
          return calculateCoveredSchools.has(schoolId);
        })
      };
      
      source.setData(coveredSchoolsData);
      console.log(`✅ Updated covered schools data: ${coveredSchoolsData.features.length} schools covered out of ${priorityData.features.length} total`);
      console.log(`Note: Circle visibility is handled by connectivity/electricity filter effect`);
    }
  }, [calculateCoveredSchools, priorityData, mapLoaded]);

  // Efecto para aplicar filtro del slider a las capas visibles (sin conectividad)
  useEffect(() => {
    if (!map.current) return;

    activeLayers
      .filter(layer => layer.visible && layer.layer !== 'school') // Solo capas que no son escuelas (torres)
      .forEach(layer => {
        const layerId = `${layer.id}-layer`;
        if (map.current!.getLayer(layerId)) {
          // Para existing-towers y optimal-tower-network, NO aplicar filtro del slider (mostrar todas las torres)
          if (layer.id === 'existing-towers' || layer.id === 'optimal-tower-network') {
            console.log(`Skipping slider filter for ${layer.id}`);
            return;
          }
          
          // Aplicar filtro que muestre puntos con valores >= sliderValue
          // sliderValue = 0 → muestra todos (>= 0)
          // sliderValue = 100 → muestra solo rojos (>= 100)
          map.current!.setFilter(layerId, [
            'all',
            ['has', layer.property],
            ['>=', ['get', layer.property], sliderValue]
          ] as any);
          
          console.log(`Applied slider filter to ${layer.name}: >= ${sliderValue}`);
        }
      });
    
    console.log(`Slider value: ${sliderValue}, showing points >= ${sliderValue}`);
  }, [sliderValue, activeLayers]);
  // Efecto para aplicar filtros de conectividad y electricity a todas las capas visibles
  useEffect(() => {
    if (!map.current || !connectivityData) return;

    // Aplicar filtros a todas las capas de escuelas visibles
    activeLayers
      .filter(layer => layer.visible && layer.layer === 'school')
      .forEach(layer => {
        const layerId = `${layer.id}-layer`;
        if (!map.current!.getLayer(layerId)) return;

        // Crear filtro de conectividad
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

        // Crear filtro de electricity availability
        const electricityConditions = [];
        if (electricityFilters.electricityConnected) {
          electricityConditions.push(['==', ['get', 'electricity_availability'], 'Yes']);
        }
        if (electricityFilters.electricityNotConnected) {
          electricityConditions.push(['==', ['get', 'electricity_availability'], 'No']);
        }
        if (electricityFilters.electricityUnknown) {
          // Captura valores null, undefined y cualquier otro valor que no sea "Yes" o "No"
          electricityConditions.push([
            'all',
            ['!=', ['get', 'electricity_availability'], 'Yes'],
            ['!=', ['get', 'electricity_availability'], 'No']
          ]);
        }

        // Crear filtro de education level
        const educationConditions: any[] = [];
        const selectedEducationLevels = Object.entries(educationFilters)
          .filter(([_, selected]) => selected)
          .map(([level, _]) => level);

        if (selectedEducationLevels.length > 0) {
          selectedEducationLevels.forEach(level => {
            educationConditions.push(['==', ['get', 'education_level'], level]);
          });
        }

        // Combinar con filtro de slider existente
        const sliderFilter: any = [
          'all',
          ['has', layer.property],
          ['>=', ['get', layer.property], sliderValue]
        ];

        // Si no hay condiciones seleccionadas, ocultar todos los puntos
        if (connectivityConditions.length === 0 || electricityConditions.length === 0) {
          map.current!.setFilter(layerId, ['==', ['get', 'connectivity_status'], 'none'] as any);
        } else {
          const connectivityFilter: any = connectivityConditions.length === 1 
            ? connectivityConditions[0]
            : ['any', ...connectivityConditions];
          
          const electricityFilter: any = electricityConditions.length === 1
            ? electricityConditions[0]
            : ['any', ...electricityConditions];
          
          // Crear filtro de education level si hay selecciones
          const educationFilter: any = educationConditions.length === 0 
            ? null 
            : educationConditions.length === 1 
              ? educationConditions[0]
              : ['any', ...educationConditions];
          
          // Para priority-school-index, añadir filtro para ocultar escuelas cubiertas si las torres están visibles
          let finalFilter: any;
          if (layer.id === 'priority-school-index') {
            const towersLayer = activeLayers.find(l => l.id === 'optimal-tower-network');
            const shouldHideCovered = towersLayer?.visible && calculateCoveredSchools.size > 0;
            
            if (shouldHideCovered) {
              // Crear condición para excluir escuelas cubiertas
              const coveredIds = Array.from(calculateCoveredSchools);
              const notCoveredCondition: any = ['!', ['in', ['get', 'school_id_giga'], ['literal', coveredIds]]];
              
              // Combinar todos los filtros: slider AND connectivity AND electricity AND (education) AND not covered
              if (educationFilter) {
                finalFilter = ['all', sliderFilter, connectivityFilter, electricityFilter, educationFilter, notCoveredCondition];
              } else {
                finalFilter = ['all', sliderFilter, connectivityFilter, electricityFilter, notCoveredCondition];
              }
              console.log(`🔵 Applied filter hiding ${coveredIds.length} covered schools`);
            } else {
              // Combinar todos los filtros: slider AND connectivity AND electricity AND (education)
              if (educationFilter) {
                finalFilter = ['all', sliderFilter, connectivityFilter, electricityFilter, educationFilter];
              } else {
                finalFilter = ['all', sliderFilter, connectivityFilter, electricityFilter];
              }
            }
          } else {
            // Para otras capas, solo slider, connectivity, electricity y education
            if (educationFilter) {
              finalFilter = ['all', sliderFilter, connectivityFilter, electricityFilter, educationFilter];
            } else {
              finalFilter = ['all', sliderFilter, connectivityFilter, electricityFilter];
            }
          }
          
          map.current!.setFilter(layerId, finalFilter as any);
        }
        
        // También aplicar los mismos filtros a la capa de escuelas cubiertas si existe
        if (layer.id === 'priority-school-index') {
          const coveredLayerId = `${layerId}-covered`;
          if (map.current!.getLayer(coveredLayerId)) {
            if (connectivityConditions.length === 0 || electricityConditions.length === 0) {
              map.current!.setFilter(coveredLayerId, ['==', ['get', 'connectivity_status'], 'none'] as any);
            } else {
              const connectivityFilter: any = connectivityConditions.length === 1 
                ? connectivityConditions[0]
                : ['any', ...connectivityConditions];
              
              const electricityFilter: any = electricityConditions.length === 1
                ? electricityConditions[0]
                : ['any', ...electricityConditions];
              
              // Crear filtro de education level para covered layer también
              const educationFilter: any = educationConditions.length === 0 
                ? null 
                : educationConditions.length === 1 
                  ? educationConditions[0]
                  : ['any', ...educationConditions];
              
              if (educationFilter) {
                map.current!.setFilter(coveredLayerId, ['all', sliderFilter, connectivityFilter, electricityFilter, educationFilter] as any);
              } else {
                map.current!.setFilter(coveredLayerId, ['all', sliderFilter, connectivityFilter, electricityFilter] as any);
              }
            }
          }
        }
      });

    console.log(`Filters applied with slider >= ${sliderValue}:`, {
      connectivity: connectivityFilters,
      electricity: electricityFilters,
      education: educationFilters
    });
  }, [connectivityFilters, electricityFilters, educationFilters, activeLayers, sliderValue, connectivityData, calculateCoveredSchools]);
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
          onChildPriorityChange={handleChildPriorityChange}
          towerKValue={towerKValue}
          onTowerKValueChange={handleTowerKValueChange}
          priorityLevels={priorityLevels}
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
          electricityConnected={electricityFilters.electricityConnected}
          electricityNotConnected={electricityFilters.electricityNotConnected}
          electricityUnknown={electricityFilters.electricityUnknown}
          educationLevel={educationFilters}
          onChange={handleConnectivityChange}
          onElectricityChange={handleElectricityChange}
          onEducationChange={handleEducationChange}
          connectivityData={connectivityData}
        />
        
        {/* Loader Modal para cambios de prioridad */}
        <LoaderModal 
          isVisible={isLoadingPriority}
          message="Loading priority data..."
        />
        
        {/* Loading Overlay */}
        {(isLoading || climateLoading || socialLoading || connectivityLoading) && (
          <div className="loading-overlay">
            <div className="loading-content">
              {isLoading ? (
                <>
                  <div className="loading-logos">
                    <img src="/img/giga_logo.png" alt="GIGA" className="loading-logo loading-logo-white" />
                    <span className="loading-separator">|</span>
                    <img src="/img/moai_logo.jpg" alt="MOAI" className="loading-logo" />
                  </div>
                  <p className="loading-text">Loading UNICEF Project Connect</p>
                </>
              ) : (
                <>
                  <div className="loading-spinner"></div>
                  <p className="loading-text">Loading school data...</p>
                </>
              )}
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