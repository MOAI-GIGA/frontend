import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import { useGeoJSON } from '../../hooks';
import { Sidebar, Slider, MapControls, ConnectivityFilter, LoaderModal, ConnectedSchoolsBanner } from '../UI';
import { MdLogout } from 'react-icons/md';
import type { LayerConfig } from '../../types';

// Types for map configuration
interface MapContainerProps {
  className?: string;
  onLogout?: () => void;
  onShowInfo?: () => void;
  user?: string | null;
}

interface MapConfig {
  style: string;
  center: [number, number];
  zoom: number;
  minZoom: number;
  maxZoom: number;
  attributionControl: false | maplibregl.AttributionControlOptions | undefined;
}

// Build a MapLibre color interpolation expression for a numeric property
const getColorExpression = (property: string) => {
  return [
    'interpolate',
    ['linear'],
    ['coalesce', ['get', property], 0],
    0,
    '#7CCF35',
    25,
    '#FFDF20',
    50,
    '#FF8904',
    75,
    '#E7180B',
    100,
    '#9F0712',
  ];
};

// Available priority file combinations
const AVAILABLE_PRIORITY_FILES = [
  // Base combination (no sub-index children)
  'cli3_soc3_acc3',
  'cli3_soc3_acc5',
  'cli3_soc5_acc3',
  'cli5_soc3_acc3',
  // Extended combinations (parent weight = 5, sub-indices at default 3)
  'cli3_soc3_acc5_hea3_pow3_roa3', // access=5
  'cli3_soc5_acc3_pov3_nut3', // social=5
  'cli5_soc3_acc3_hea3_geo3_sho3_hyd3', // climate=5
];

// Available tower file combinations (K50, K200, and K400 variants)
const AVAILABLE_TOWER_PRIORITY_FILES = [
  'K50_cli3_soc3_acc3',
  'K50_cli3_soc3_acc5',
  'K50_cli3_soc5_acc3',
  'K50_cli5_soc3_acc3',

  'K200_cli3_soc3_acc3',
  'K200_cli3_soc3_acc5',
  'K200_cli3_soc5_acc3',
  'K200_cli5_soc3_acc3',

  'K400_cli3_soc3_acc3',
  'K400_cli3_soc3_acc5',
  'K400_cli3_soc5_acc3',
  'K400_cli5_soc3_acc3',
  // Extended combinations (climate weight = 5)
  // Base combination (all child priorities = 3)
  'K50_cli5_soc3_acc3_hea3_geo3_sho3_hyd3',
  'K200_cli5_soc3_acc3_hea3_geo3_sho3_hyd3',
  'K400_cli5_soc3_acc3_hea3_geo3_sho3_hyd3',
  // Variants with one child priority = 5
  'K50_cli5_soc3_acc3_hea3_geo3_sho3_hyd5',
  'K50_cli5_soc3_acc3_hea3_geo3_sho5_hyd3',
  'K50_cli5_soc3_acc3_hea3_geo5_sho3_hyd3',
  'K50_cli5_soc3_acc3_hea5_geo3_sho3_hyd3',

  'K200_cli5_soc3_acc3_hea3_geo3_sho3_hyd5',
  'K200_cli5_soc3_acc3_hea3_geo3_sho5_hyd3',
  'K200_cli5_soc3_acc3_hea3_geo5_sho3_hyd3',
  'K200_cli5_soc3_acc3_hea5_geo3_sho3_hyd3',
  
  'K400_cli5_soc3_acc3_hea3_geo3_sho3_hyd5',
  'K400_cli5_soc3_acc3_hea3_geo3_sho5_hyd3',
  'K400_cli5_soc3_acc3_hea3_geo5_sho3_hyd3',
  'K400_cli5_soc3_acc3_hea5_geo3_sho3_hyd3',
  // Extended combinations (social weight = 5)
  'K50_cli3_soc5_acc3_pov3_nut3',
  'K200_cli3_soc5_acc3_pov3_nut3',
  'K400_cli3_soc5_acc3_pov3_nut3',
  // Extended combinations (access weight = 5)
  'K50_cli3_soc3_acc5_hea3_pow3_roa3',
  'K200_cli3_soc3_acc5_hea3_pow3_roa3',
  'K400_cli3_soc3_acc5_hea3_pow3_roa3',
];

// Layer definitions
const AVAILABLE_LAYERS: LayerConfig[] = [
  {
    id: 'priority-school-index',
    name: 'Priority School Index',
    description: 'Integrated priority index for schools',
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
    description: 'Recommended locations for new connectivity towers',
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
    icon: 'FaEarthAfrica',
    description: 'Composite climate-hazard index for schools',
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
        icon: 'FaTemperatureHigh',
        description: 'Extreme heat-stress conditions',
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
        icon: 'MdTerrain',
        description: 'Landslide and seismic hazards in school areas',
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
        icon: 'FaWind',
        description: 'Cyclone & Wildfire exposure',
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
        name: 'Hydro-climatic Risk',
        icon: 'MdFlood',
        description: 'Flood, rainfall and drought hazards',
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
      },
    ],
  },
  {
    id: 'social-index',
    name: 'Social Index',
    icon: 'FaPeopleRoof',
    description: 'Composite social-vulnerability index for schools',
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
        icon: 'MdMonetizationOn',
        description: 'Socio-economic vulnerability',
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
        icon: 'MdRestaurant',
        description: 'Child malnutrition prevalence',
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
    icon: 'IoAccessibility',
    description: 'Composite infrastructure accessibility index for schools',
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
        icon: 'GiHealthNormal',
        description: 'Proximity to healthcare facilities',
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
        icon: 'MdPower',
        description: 'Proximity to high-voltage power grid',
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
        icon: 'FaRoad',
        description:
          'Road network connectivity',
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
    description: 'Existing telecommunication infrastructure',
    color: '#524632',
    dataPath: '/data/towers_existing.geojson',
    property: 'ExistingTower_school_100',
    visible: false,
    minValue: 0,
    maxValue: 100,
    group: 'other',
    layer: 'tower',
    isIndependent: true,
  },
];

// Helper function to flatten layers including children
const flattenLayers = (layers: LayerConfig[]): LayerConfig[] => {
  const flattened: LayerConfig[] = [];

  layers.forEach((layer) => {
    // Add parent layer
    flattened.push(layer);

    // Add children if they exist
    if (layer.children && layer.children.length > 0) {
      flattened.push(...layer.children);
    }
  });

  return flattened;
};

const MapContainer: React.FC<MapContainerProps> = ({ className = '', onLogout, onShowInfo, user }) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const loadStartTime = useRef<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const [activeLayers, setActiveLayers] = useState<LayerConfig[]>(() => {
    return flattenLayers(AVAILABLE_LAYERS);
  });

  // Slider at 0 shows all points
  const [sliderValue, setSliderValue] = useState<number>(0);

  const [priorityLevels, setPriorityLevels] = useState({
    climate: 3,
    social: 3,
    access: 3,
  });

  // Sub-index weights, active only when parent priority = 5
  const [childPriorities, setChildPriorities] = useState({
    heat: 3,
    geo: 3,
    shocks: 3,
    hydro: 3,
    poverty: 3,
    nutritional: 3,
    health: 3,
    power: 3,
    road: 3,
  });

  const [towerKValue, setTowerKValue] = useState<50 | 200 | 400>(50);

  const [isLoadingPriority, setIsLoadingPriority] = useState(false);
  const [showConnectedBanner, setShowConnectedBanner] = useState(false);

  // Dynamic GeoJSON paths based on selected priority weights
  const [priorityPath, setPriorityPath] = useState(
    '/data/priority_school/schools_priority_index_cli3_soc3_acc3.geojson',
  );
  const [towersPriorityPath, setTowersPriorityPath] = useState(
    '/data/priority_tower/optimal_towers_K50_cli3_soc3_acc3_EPSG4326.geojson',
  );

  const [connectivityFilters, setConnectivityFilters] = useState({
    connected: true,
    notConnected: true,
    unknown: true,
  });

  const [electricityFilters, setElectricityFilters] = useState({
    electricityConnected: true,
    electricityNotConnected: true,
    electricityUnknown: true,
  });

  const [educationFilters, setEducationFilters] = useState<{ [key: string]: boolean }>({});
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileSidebarHeightVh, setMobileSidebarHeightVh] = useState(52);

  const [isConnectivityFilterMinimized, setIsConnectivityFilterMinimized] = useState(
    window.innerWidth <= 1200,
  );

  const [currentMapStyle, setCurrentMapStyle] = useState(0);

  const mapStyles = [
    'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
    'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
    'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
  ];

  const {
    data: climateData,
    loading: climateLoading,
    error: climateError,
  } = useGeoJSON('/data/schools_climate_index.geojson');

  const {
    data: socialData,
    loading: socialLoading,
    error: socialError,
  } = useGeoJSON('/data/schools_social_index.geojson');

  const {
    data: connectivityData,
    loading: connectivityLoading,
    error: connectivityError,
  } = useGeoJSON('/data/priority_school/schools_priority_index_cli3_soc3_acc3.geojson');

  const { data: priorityData } = useGeoJSON(priorityPath);

  const { data: towersOptimalData } = useGeoJSON(towersPriorityPath);

  const { data: accessData } = useGeoJSON('/data/schools_access_index.geojson');

  const { data: towersExistingData } = useGeoJSON('/data/towers_existing.geojson');

  /** Build a GeoJSON path from the selected priority weights and sub-indices. */
  const generatePriorityPath = useCallback(
    (
      climate: number,
      social: number,
      access: number,
      type: 'schools' | 'towers',
      kValue: 50 | 200 | 400 = 50,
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
      },
    ) => {
      if (type === 'schools') {
        let combination = `cli${climate}_soc${social}_acc${access}`;

        // Append sub-index weights when a parent axis reaches level 5
        if (climate === 5 && childPriorities) {
          combination += `_hea${childPriorities.heat || 3}_geo${childPriorities.geo || 3}_sho${childPriorities.shocks || 3}_hyd${childPriorities.hydro || 3}`;
        }
        if (social === 5 && childPriorities) {
          combination += `_pov${childPriorities.poverty || 3}_nut${childPriorities.nutritional || 3}`;
        }
        if (access === 5 && childPriorities) {
          combination += `_hea${childPriorities.health || 3}_pow${childPriorities.power || 3}_roa${childPriorities.road || 3}`;
        }

        // Fall back to default if the generated combination does not exist
        if (AVAILABLE_PRIORITY_FILES.includes(combination)) {
          return `/data/priority_school/schools_priority_index_${combination}.geojson`;
        } else {
          console.warn(`Priority combination ${combination} not available, using default`);
          return '/data/priority_school/schools_priority_index_cli3_soc3_acc3.geojson';
        }
      } else {
        // Tower path: include the K-value prefix
        let combination = `K${kValue}_cli${climate}_soc${social}_acc${access}`;

        // Append sub-index weights when a parent axis reaches level 5
        if (climate === 5 && childPriorities) {
          combination += `_hea${childPriorities.heat || 3}_geo${childPriorities.geo || 3}_sho${childPriorities.shocks || 3}_hyd${childPriorities.hydro || 3}`;
        }
        if (social === 5 && childPriorities) {
          combination += `_pov${childPriorities.poverty || 3}_nut${childPriorities.nutritional || 3}`;
        }
        if (access === 5 && childPriorities) {
          combination += `_hea${childPriorities.health || 3}_pow${childPriorities.power || 3}_roa${childPriorities.road || 3}`;
        }

        if (AVAILABLE_TOWER_PRIORITY_FILES.includes(combination)) {
          const path = `/data/priority_tower/optimal_towers_${combination}_EPSG4326.geojson`;
          return path;
        } else {
          // Default to K50 base combination
          console.warn(`❌ [TOWER] Combination ${combination} not available, using default`);
          return '/data/priority_tower/optimal_towers_K50_cli3_soc3_acc3_EPSG4326.geojson';
        }
      }
    },
    [],
  );

  // Merge data from all active layers into a lookup map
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
    connectivity: connectivityData,
  };

  // Get data from the currently visible school layer for filters
  const activeSchoolLayerData = useMemo(() => {
    const visibleSchoolLayer = activeLayers.find(
      (layer) => layer.visible && layer.layer === 'school'
    );
    if (!visibleSchoolLayer) return priorityData; // Fallback
    const layerData = dataMap[visibleSchoolLayer.id] || priorityData;
    console.log(`Active school layer: ${visibleSchoolLayer?.id}, using data with ${layerData?.features?.length || 0} features`);
    return layerData;
  }, [activeLayers, priorityData, climateData, socialData, accessData]);

  // Map configuration
  const mapConfig: MapConfig = {
    style: mapStyles[currentMapStyle],
    center: [35, -18], // Centered on Mozambique
    zoom: 6,
    minZoom: 2,
    maxZoom: 12,
    attributionControl: false,
  };

  // Debug logging for tower data loading
  useEffect(() => {
  }, [towersPriorityPath]);

  useEffect(() => {
    if (towersOptimalData) {
      const firstFeature = towersOptimalData.features?.[0];
      if (firstFeature) {
      }
    }
  }, [towersOptimalData]);

  /** Haversine distance between two geographic points (meters). */
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  /** Identify schools within tower coverage radius. */
  const calculateCoveredSchools = useMemo(() => {
    if (!priorityData?.features || !towersOptimalData?.features) {
      console.log('Cannot calculate covered schools - missing data:', {
        hasSchools: !!priorityData?.features,
        hasTowers: !!towersOptimalData?.features,
      });
      return new Set<string>();
    }

    const coveredSchoolIds = new Set<string>();

    priorityData.features.forEach((school: any) => {
      const schoolLon = school.geometry.coordinates[0];
      const schoolLat = school.geometry.coordinates[1];
      const schoolId = school.properties.school_id_giga;

      towersOptimalData.features.forEach((tower: any) => {
        const towerLon = tower.geometry.coordinates[0];
        const towerLat = tower.geometry.coordinates[1];
        const towerRadius = tower.properties.R_m;

        const distance = calculateDistance(schoolLat, schoolLon, towerLat, towerLon);

        if (distance <= towerRadius) {
          coveredSchoolIds.add(schoolId);
        }
      });
    });

    console.log(
      `Covered schools calculated: ${coveredSchoolIds.size} out of ${priorityData.features.length} total schools`,
    );
    console.log(`Total towers: ${towersOptimalData.features.length}`);
    return coveredSchoolIds;
  }, [priorityData, towersOptimalData]);

  /** Check if both required priority layers are active simultaneously. */
  const bothPriorityLayersActive = useMemo(() => {
    const schoolActive = activeLayers.find((l) => l.id === 'priority-school-index' && l.visible);
    const towerActive = activeLayers.find((l) => l.id === 'optimal-tower-network' && l.visible);
    return !!(schoolActive && towerActive);
  }, [activeLayers]);

  /**
   * Get connected schools count from the last feature of towersOptimalData.
   * The last row is the final iteration of the greedy model and holds the
   * cumulative covered_count (total schools reached by the tower network).
   */
  const connectedSchoolsCount = useMemo(() => {
    if (!towersOptimalData?.features?.length) return 0;
    const lastFeature = towersOptimalData.features[towersOptimalData.features.length - 1];
    return (lastFeature as any)?.properties?.covered_count ?? 0;
  }, [towersOptimalData]);

  const connectedSchoolsScoringAverage = useMemo(() => {
    if (!towersOptimalData?.features?.length) return 0;
    const lastFeature = towersOptimalData.features[towersOptimalData.features.length - 1] as any;
    const scoreSum = lastFeature?.properties?.covered_score_sum ?? 0;
    const count = lastFeature?.properties?.covered_count ?? 0;
    return count > 0 ? scoreSum / count : 0;
  }, [towersOptimalData]);

  /** Show connected-schools banner once loading ends and both layers are on. */
  useEffect(() => {
    if (!bothPriorityLayersActive || isLoadingPriority) {
      setShowConnectedBanner(false);
      return;
    }
    if (connectedSchoolsCount > 0) {
      setShowConnectedBanner(true);
    }
  }, [bothPriorityLayersActive, isLoadingPriority, connectedSchoolsCount]);

  /** Toggle a single layer, enforcing parent-child and priority exclusivity rules. */
  const toggleLayer = (layerId: string) => {
    setActiveLayers((prev) => {
      const layer = prev.find((l) => l.id === layerId);
      if (!layer) return prev;

      // When a priority layer is active, secondary layers cannot be toggled
      if (!layer.isPriorityLayer && !layer.isIndependent && layer.group === 'other') {
        const anyPriorityActive = prev.some((l) => l.isPriorityLayer && l.visible);
        if (anyPriorityActive) {
          console.log(`Cannot toggle ${layerId}: priority layer is active`);
          return prev;
        }
      }

      if (layer.lockedBy) return prev;

      const newVisible = !layer.visible;
      let updatedLayers = [...prev];

      // Mutual exclusivity between parent and child layers

      if (layer.parentId) {
        if (newVisible) {
          // Activating a child: hide parent and siblings
          updatedLayers = updatedLayers.map((l) => {
            if (l.id === layer.parentId) {
              return { ...l, visible: false };
            }
            if (l.parentId === layer.parentId && l.id !== layerId) {
              return { ...l, visible: false };
            }
            if (l.id === layerId) {
              return { ...l, visible: true };
            }
            return l;
          });
        } else {
          updatedLayers = updatedLayers.map((l) =>
            l.id === layerId ? { ...l, visible: false } : l,
          );
        }
      } else {
        const layerWithChildren = AVAILABLE_LAYERS.find((l) => l.id === layerId);
        if (
          layerWithChildren &&
          layerWithChildren.children &&
          layerWithChildren.children.length > 0
        ) {
          if (newVisible) {
            // Activating parent: hide all children
            updatedLayers = updatedLayers.map((l) => {
              if (l.id === layerId) {
                return { ...l, visible: true };
              }
              if (layerWithChildren.children!.some((child) => child.id === l.id)) {
                return { ...l, visible: false };
              }
              return l;
            });
          } else {
            updatedLayers = updatedLayers.map((l) =>
              l.id === layerId ? { ...l, visible: false } : l,
            );
          }
        } else {
          updatedLayers = updatedLayers.map((l) =>
            l.id === layerId ? { ...l, visible: newVisible } : l,
          );
        }
      }

      if (layer.isPriorityLayer) {
        if (newVisible) {
          if (layerId === 'priority-school-index') {
            // Lock all non-independent secondary school layers
            updatedLayers = updatedLayers.map((l) => {
              if (l.group === 'other' && l.layer === 'school' && !l.isIndependent) {
                return { ...l, visible: false, lockedBy: 'priority-school-index' };
              }
              return l;
            });
          } else if (layerId === 'optimal-tower-network') {
            // Activate both priority layers and lock all secondary layers
            updatedLayers = updatedLayers.map((l) => {
              if (l.id === 'priority-school-index') {
                return { ...l, visible: true };
              }
              if (
                ((l.group === 'other' && l.layer === 'school') ||
                  (l.group === 'other' && l.layer === 'tower')) &&
                !l.isIndependent
              ) {
                return { ...l, visible: false, lockedBy: 'optimal-tower-network' };
              }
              return l;
            });
          }
        } else {
          // Deactivating: check if another priority layer remains active
          const otherPriorityActive = updatedLayers.find(
            (l) => l.isPriorityLayer && l.id !== layerId && l.visible,
          );

          if (otherPriorityActive) {
            // Re-lock layers under the remaining priority layer
            updatedLayers = updatedLayers.map((l) => {
              if (l.lockedBy === layerId) {
                if (otherPriorityActive.id === 'priority-school-index') {
                  if (l.group === 'other' && l.layer === 'school' && !l.isIndependent) {
                    return { ...l, lockedBy: 'priority-school-index' };
                  }
                } else if (otherPriorityActive.id === 'optimal-tower-network') {
                  if (
                    ((l.group === 'other' && l.layer === 'school') ||
                      (l.group === 'other' && l.layer === 'tower')) &&
                    !l.isIndependent
                  ) {
                    return { ...l, lockedBy: 'optimal-tower-network' };
                  }
                }
                return { ...l, lockedBy: undefined };
              }
              return l;
            });
          } else {
            // No priority layer active: unlock all layers
            updatedLayers = updatedLayers.map((l) => {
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

  /** Toggle all parent secondary layers (excludes children and priority). */
  const toggleAllLayers = (visible: boolean) => {
    setActiveLayers((prev) => {
      // Block activation while a priority layer is active
      if (visible) {
        const anyPriorityActive = prev.some((l) => l.isPriorityLayer && l.visible);
        if (anyPriorityActive) {
          console.log('Cannot toggle all layers: priority layer is active');
          return prev;
        }
      }

      return prev.map((layer) => {
        if (layer.group === 'other' && !layer.parentId) {
          if (visible && layer.lockedBy) {
            return layer;
          }
          return { ...layer, visible };
        }
        return layer;
      });
    });
  };

  const handleSliderChange = (value: number) => {
    setSliderValue(value);
  };

  const handleConnectivityChange = (filters: {
    connected: boolean;
    notConnected: boolean;
    unknown: boolean;
  }) => {
    setConnectivityFilters(filters);
    console.log('Connectivity filters updated:', filters);
  };

  const handleElectricityChange = (filters: {
    electricityConnected: boolean;
    electricityNotConnected: boolean;
    electricityUnknown: boolean;
  }) => {
    setElectricityFilters(filters);
    console.log('Electricity filters updated:', filters);
  };

  const handleEducationChange = (filters: { [key: string]: boolean }) => {
    setEducationFilters(filters);
    console.log('Education filters updated:', filters);
  };

  // Handle priority level change and regenerate GeoJSON paths
  const handlePriorityLevelChange = useCallback(
    (layerId: string, level: 1 | 2 | 3 | 4 | 5) => {
      setActiveLayers((prev) =>
        prev.map((layer) => (layer.id === layerId ? { ...layer, priorityLevel: level } : layer)),
      );

      let priorityType: 'climate' | 'social' | 'access' | null = null;
      if (layerId === 'climate-index') priorityType = 'climate';
      else if (layerId === 'social-index') priorityType = 'social';
      else if (layerId === 'accessibility-index') priorityType = 'access';

      if (priorityType) {
        setIsLoadingPriority(true);

        setPriorityLevels((prev) => {
          const newLevels = { ...prev, [priorityType!]: level };

          setTimeout(() => {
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
              childPrioritiesForPath,
            );
            const newTowersPath = generatePriorityPath(
              newLevels.climate,
              newLevels.social,
              newLevels.access,
              'towers',
              towerKValue,
              childPrioritiesForPath,
            );

            if (newSchoolsPath !== priorityPath) {
              setPriorityPath(newSchoolsPath);
              console.log(`Priority level for ${layerId} set to ${level}`);
              console.log(`New schools path: ${newSchoolsPath}`);
            } else {
              console.log(`Priority combination not available, keeping default file`);
            }

            if (newTowersPath !== towersPriorityPath) {
              setTowersPriorityPath(newTowersPath);
              console.log(`Towers path updated: ${newTowersPath}`);
            }

            setTimeout(() => setIsLoadingPriority(false), 500);
          }, 100);

          return newLevels;
        });
      }
    },
    [generatePriorityPath, priorityPath, towersPriorityPath, towerKValue, childPriorities],
  );

  // Handle sub-index priority change
  const handleChildPriorityChange = useCallback(
    (layerId: string, level: 1 | 2 | 3 | 4 | 5) => {
      setActiveLayers((prev) =>
        prev.map((layer) => (layer.id === layerId ? { ...layer, priorityLevel: level } : layer)),
      );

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

        setChildPriorities((prev) => {
          const newChildPriorities = { ...prev, [childType]: level };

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
              childPrioritiesForPath,
            );

            const newTowersPath = generatePriorityPath(
              priorityLevels.climate,
              priorityLevels.social,
              priorityLevels.access,
              'towers',
              towerKValue,
              childPrioritiesForPath,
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
    },
    [
      generatePriorityPath,
      priorityPath,
      towersPriorityPath,
      towerKValue,
      priorityLevels,
      childPriorities,
    ],
  );

  // Handle tower K-value change
  const handleTowerKValueChange = useCallback(
    (kValue: 50 | 200 | 400) => {
      setTowerKValue(kValue);
      setIsLoadingPriority(true);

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
          childPrioritiesForPath,
        );

        setTowersPriorityPath(newTowersPath);
        
        setTimeout(() => setIsLoadingPriority(false), 500);
      }, 100);
    },
    [generatePriorityPath, priorityLevels, childPriorities],
  );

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

    const allData = [climateData, socialData, connectivityData].filter(Boolean);
    if (allData.length > 0) {
      const coordinates = allData.flatMap(
        (data) => data && data.features.map((f: any) => f.geometry.coordinates),
      );

      if (coordinates.length > 0) {
        const bounds = coordinates.reduce(
          (bounds, coord) => {
            return bounds.extend(coord as [number, number]);
          },
          new maplibregl.LngLatBounds(coordinates[0], coordinates[0]),
        );

        map.current.fitBounds(bounds, {
          padding: 60,
          maxZoom: 10,
          duration: 1000,
        });
      }
    }
  };

  const handleToggleStyle = () => {
    setCurrentMapStyle((prev) => (prev + 1) % mapStyles.length);
  };

  useEffect(() => {
    if (!mapContainer.current) return;
    loadStartTime.current = Date.now();

    try {
      map.current = new maplibregl.Map({
        container: mapContainer.current,
        style: mapConfig.style,
        center: mapConfig.center,
        zoom: mapConfig.zoom,
        minZoom: mapConfig.minZoom,
        maxZoom: mapConfig.maxZoom,
        attributionControl: mapConfig.attributionControl,
      });

      map.current.on('load', () => {
        console.log('Map loaded successfully');

        // Tower SVG icon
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

        const towerImg = new Image(32, 32);

        // House SDF icon (monochrome black — MapLibre colorizes via icon-color)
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

        const houseImg = new Image(32, 32);

        let towerLoaded = false;
        let houseLoaded = false;

        const checkBothLoaded = () => {
          if (towerLoaded && houseLoaded) {
            // Ensure minimum 2s loader display for perceived performance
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
            // Register as SDF for dynamic icon-color support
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Sync setState in catch is required for error handling
      setMapError('Failed to initialize map');
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!map.current) return;

    map.current.setStyle(mapStyles[currentMapStyle]);
    console.log(
      `Map style changed to: ${currentMapStyle === 0 ? 'Dark' : currentMapStyle === 1 ? 'Light' : 'Streets'}`,
    );
  }, [currentMapStyle]);

  // Add map layers once data is loaded
  useEffect(() => {
    if (!mapLoaded || !map.current) return;

    flattenLayers(AVAILABLE_LAYERS).forEach((layer) => {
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

      // Update existing source or create new one
      if (map.current!.getSource(sourceId)) {
        const source = map.current!.getSource(sourceId) as maplibregl.GeoJSONSource;
        source.setData(data);
      } else {
        map.current!.addSource(sourceId, {
          type: 'geojson',
          data: data,
          cluster: false,
        });

        // Tower layers: render coverage circles and symbol icons
        if (layer.id === 'existing-towers' || layer.id === 'optimal-tower-network') {
          // Coverage area circles (optimal-tower-network only)
          if (layer.id === 'optimal-tower-network') {
            map.current!.addLayer({
              id: `${layerId}-coverage`,
              type: 'circle',
              source: sourceId,
              paint: {
                'circle-radius': [
                  'interpolate',
                  ['exponential', 2],
                  ['zoom'],
                  // At zoom 8, 4000m ≈ 13px, 2000m ≈ 6.5px, 1000m ≈ 3.3px
                  8,
                  ['/', ['coalesce', ['get', 'R_m'], 2000], 305],
                  // At zoom 10, 4000m ≈ 52px, 2000m ≈ 26px, 1000m ≈ 13px
                  10,
                  ['/', ['coalesce', ['get', 'R_m'], 2000], 76],
                  // At zoom 12, 4000m ≈ 210px, 2000m ≈ 105px, 1000m ≈ 52px
                  12,
                  ['/', ['coalesce', ['get', 'R_m'], 2000], 19],
                  // At zoom 14, 4000m ≈ 840px, 2000m ≈ 420px, 1000m ≈ 210px
                  14,
                  ['/', ['coalesce', ['get', 'R_m'], 2000], 4.75],
                ],
                'circle-color': '#cacaca',
                'circle-opacity': 0.15,
                'circle-stroke-width': 2,
                'circle-stroke-color': '#4a4a4a',
                'circle-stroke-opacity': 0.6,
              },
              layout: {
                visibility: layer.visible ? 'visible' : 'none',
              },
            });

            console.log(`Added coverage area layer for: ${layer.name}`);
          }

          // Tower icon layer (rendered above coverage circles)
          map.current!.addLayer({
            id: layerId,
            type: 'symbol',
            source: sourceId,
            layout: {
              'icon-image': 'tower-icon',
              'icon-size': [
                'interpolate',
                ['linear'],
                ['zoom'],
                1,
                0.15,
                5,
                0.25,
                8,
                0.4,
                10,
                0.6,
                15,
                0.85,
              ],
              'icon-allow-overlap': true,
              'icon-ignore-placement': true,
              visibility: layer.visible ? 'visible' : 'none',
            },
            paint: {
              'icon-opacity': 1,
            },
          });

          console.log(`Added layer: ${layer.name} with tower icons`);
          console.log(`  - Layer ID: ${layerId}`);
          console.log(`  - Source ID: ${sourceId}`);
          console.log(`  - Initial visibility: ${layer.visible ? 'visible' : 'none'}`);
        } else {
          // Circle layer with index-based color interpolation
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
                1,
                0.5,
                5,
                1.5,
                10,
                3.5,
                15,
                5.5,
                20,
                8.5,
              ],
              'circle-color': colorExpression as any,
              'circle-opacity': 0.9,
              'circle-stroke-width': 0.5,
              'circle-stroke-color': colorExpression as any,
              'circle-stroke-opacity': 0.2,
            },
            layout: {
              visibility: layer.visible ? 'visible' : 'none',
            },
          });

          console.log(`Added layer: ${layer.name} with color scaling`);

          // Prepare covered-schools layer for priority-school-index
          if (layer.id === 'priority-school-index') {
            const coveredSourceId = `${layerId}-covered-source`;
            const coveredLayerId = `${layerId}-covered`;

            

            if (!map.current!.getSource(coveredSourceId)) {
              const colorExpression = getColorExpression(layer.property);

              map.current!.addSource(coveredSourceId, {
                type: 'geojson',
                data: {
                  type: 'FeatureCollection',
                  features: [],
                },
                cluster: false,
              });

              map.current!.addLayer(
                {
                  id: coveredLayerId,
                  type: 'symbol',
                  source: coveredSourceId,
                  layout: {
                    'icon-image': 'house-icon',
                    'icon-size': [
                      'interpolate',
                      ['linear'],
                      ['zoom'],
                      1,
                      0.22,
                      5,
                      0.32,
                      8,
                      0.48,
                      10,
                      0.68,
                      15,
                      0.95,
                    ],
                    'icon-allow-overlap': true,
                    'icon-ignore-placement': true,
                    visibility: 'none',
                  },
                  paint: {
                    'icon-opacity': 1,
                    'icon-color': colorExpression as any,
                  },
                },
                layerId,
              ); // Insert just above the school layer

            }
          }
        }
      }
    });

    // Fit map bounds to Mozambique data extent
    const allData = [climateData, socialData, connectivityData].filter(Boolean);
    if (allData.length > 0) {
      const coordinates = allData.flatMap(
        (data) => data && data.features.map((f: any) => f.geometry.coordinates),
      );

      if (coordinates.length > 0) {
        const bounds = coordinates.reduce(
          (bounds, coord) => {
            return bounds.extend(coord as [number, number]);
          },
          new maplibregl.LngLatBounds(coordinates[0], coordinates[0]),
        );

        map.current.fitBounds(bounds, {
          padding: 50,
          maxZoom: 8,
        });
      }
    }
  }, [
    mapLoaded,
    climateData,
    socialData,
    connectivityData,
    priorityData,
    towersOptimalData,
    accessData,
    towersExistingData,
    currentMapStyle,
    calculateCoveredSchools,
  ]);

  // Sync layer visibility with sidebar toggle state
  useEffect(() => {
    if (!map.current) return;

    activeLayers.forEach((layer) => {
      const layerId = `${layer.id}-layer`;

      if (map.current!.getLayer(layerId)) {
        map.current!.setLayoutProperty(layerId, 'visibility', layer.visible ? 'visible' : 'none');
        console.log(`${layer.name} layer ${layer.visible ? 'visible' : 'hidden'}`);
      }

      // Also toggle coverage area circles
      if (layer.id === 'optimal-tower-network') {
        const coverageLayerId = `${layerId}-coverage`;
        if (map.current!.getLayer(coverageLayerId)) {
          map.current!.setLayoutProperty(
            coverageLayerId,
            'visibility',
            layer.visible ? 'visible' : 'none',
          );
        }
      }

      // Also toggle covered-schools layer for priority-school-index
      if (layer.id === 'priority-school-index') {
        const coveredLayerId = `${layerId}-covered`;
        if (map.current!.getLayer(coveredLayerId)) {
          // Show covered schools only when both school and tower layers are visible
          const towersLayer = activeLayers.find((l) => l.id === 'optimal-tower-network');
          const showCovered = layer.visible && towersLayer?.visible;

          

          map.current!.setLayoutProperty(
            coveredLayerId,
            'visibility',
            showCovered ? 'visible' : 'none',
          );
          console.log(`Covered schools layer ${showCovered ? '✅ VISIBLE' : '❌ HIDDEN'}`);
        } else {
          console.log(`Covered layer ${coveredLayerId} not found`);
        }
      }
    });
  }, [activeLayers]);

  // Update covered-schools GeoJSON source when coverage calculation changes
  useEffect(() => {
    if (!map.current || !mapLoaded) {
      console.log('Cannot update covered schools layer:', {
        hasMap: !!map.current,
        mapLoaded,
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
        }),
      };

      source.setData(coveredSchoolsData);
      console.log(
        `✅ Updated covered schools data: ${coveredSchoolsData.features.length} schools covered out of ${priorityData.features.length} total`,
      );
      console.log(`Note: Circle visibility is handled by connectivity/electricity filter effect`);
    }
  }, [calculateCoveredSchools, priorityData, mapLoaded]);

  // Apply slider threshold filter to visible layers
  useEffect(() => {
    if (!map.current) return;

    activeLayers
      .filter((layer) => layer.visible && layer.layer !== 'school')
      .forEach((layer) => {
        const layerId = `${layer.id}-layer`;
        if (map.current!.getLayer(layerId)) {
          // Skip slider filter for tower layers that show all features
          if (layer.id === 'existing-towers' || layer.id === 'optimal-tower-network') {
            console.log(`Skipping slider filter for ${layer.id}`);
            return;
          }

          map.current!.setFilter(layerId, [
            'all',
            ['has', layer.property],
            ['>=', ['get', layer.property], sliderValue],
          ] as any);

          console.log(`Applied slider filter to ${layer.name}: >= ${sliderValue}`);
        }
      });

    console.log(`Slider value: ${sliderValue}, showing points >= ${sliderValue}`);
  }, [sliderValue, activeLayers]);
  // Apply connectivity, electricity, and education filters to all school layers
  useEffect(() => {
    if (!map.current || !activeSchoolLayerData) return;

    activeLayers
      .filter((layer) => layer.visible && layer.layer === 'school')
      .forEach((layer) => {
        const layerId = `${layer.id}-layer`;
        if (!map.current!.getLayer(layerId)) return;

        const connectivityConditions = [];
        if (connectivityFilters.connected) {
          connectivityConditions.push(['==', ['get', 'connectivity'], 'Yes']);
        }
        if (connectivityFilters.notConnected) {
          connectivityConditions.push(['==', ['get', 'connectivity'], 'No']);
        }
        if (connectivityFilters.unknown) {
          connectivityConditions.push(['==', ['get', 'connectivity'], 'Unknown']);
        }

        const electricityConditions = [];
        if (electricityFilters.electricityConnected) {
          electricityConditions.push(['==', ['get', 'electricity_availability'], 'Yes']);
        }
        if (electricityFilters.electricityNotConnected) {
          electricityConditions.push(['==', ['get', 'electricity_availability'], 'No']);
        }
        if (electricityFilters.electricityUnknown) {
          // Match any value that is neither "Yes" nor "No" (null, undefined, etc.)
          electricityConditions.push([
            'all',
            ['!=', ['get', 'electricity_availability'], 'Yes'],
            ['!=', ['get', 'electricity_availability'], 'No'],
          ]);
        }

        const educationConditions: any[] = [];
        const selectedEducationLevels = Object.entries(educationFilters)
          .filter(([_, selected]) => selected)
          .map(([level, _]) => level);

        if (selectedEducationLevels.length > 0) {
          selectedEducationLevels.forEach((level) => {
            educationConditions.push(['==', ['get', 'education_level'], level]);
          });
        }

        const sliderFilter: any = [
          'all',
          ['has', layer.property],
          ['!=', ['get', layer.property], null],
          ['>=', ['coalesce', ['get', layer.property], 0], sliderValue],
        ];

        // Build final filter based on selected conditions
        // If a category has no selections, we don't filter by it (show all for that dimension)
        const allFilterConditions: any[] = [sliderFilter];

        // Add connectivity filter only if at least one option is selected
        if (connectivityConditions.length > 0) {
          const connectivityFilter =
            connectivityConditions.length === 1
              ? connectivityConditions[0]
              : ['any', ...connectivityConditions];
          allFilterConditions.push(connectivityFilter);
        }

        // Add electricity filter only if at least one option is selected
        if (electricityConditions.length > 0) {
          const electricityFilter =
            electricityConditions.length === 1
              ? electricityConditions[0]
              : ['any', ...electricityConditions];
          allFilterConditions.push(electricityFilter);
        }

        // Add education filter only if at least one option is selected
        if (educationConditions.length > 0) {
          const educationFilter =
            educationConditions.length === 1
              ? educationConditions[0]
              : ['any', ...educationConditions];
          allFilterConditions.push(educationFilter);
        }

        console.log(`Applying filters to ${layer.id}:`, {
          connectivitySelected: connectivityConditions.length,
          electricitySelected: electricityConditions.length,
          educationSelected: educationConditions.length,
          totalConditions: allFilterConditions.length,
        });

        // Exclude covered schools from the circle layer when towers are visible
        let finalFilter: any;
        if (layer.id === 'priority-school-index') {
          const towersLayer = activeLayers.find((l) => l.id === 'optimal-tower-network');
          const shouldHideCovered = towersLayer?.visible && calculateCoveredSchools.size > 0;

          if (shouldHideCovered) {
            const coveredIds = Array.from(calculateCoveredSchools);
            const notCoveredCondition: any = [
              '!',
              ['in', ['get', 'school_id_giga'], ['literal', coveredIds]],
            ];
            finalFilter = ['all', ...allFilterConditions, notCoveredCondition];
            console.log(`Applied filter hiding ${coveredIds.length} covered schools`);
          } else {
            finalFilter = ['all', ...allFilterConditions];
          }
        } else {
          finalFilter = ['all', ...allFilterConditions];
        }

        map.current!.setFilter(layerId, finalFilter);

        // Apply the same filters to the covered-schools layer
        if (layer.id === 'priority-school-index') {
          const coveredLayerId = `${layerId}-covered`;
          if (map.current!.getLayer(coveredLayerId)) {
            // Use the same allFilterConditions array we built above
            const coveredFinalFilter = ['all', ...allFilterConditions];
            map.current!.setFilter(coveredLayerId, coveredFinalFilter as any);
          }
        }
      });

    console.log(`Filters applied with slider >= ${sliderValue}:`, {
      connectivity: connectivityFilters,
      electricity: electricityFilters,
      education: educationFilters,
    });
  }, [
    connectivityFilters,
    electricityFilters,
    educationFilters,
    activeLayers,
    sliderValue,
    activeSchoolLayerData,
    calculateCoveredSchools,
  ]);

  // Handle window resize to auto-minimize connectivity filter on small screens
  useEffect(() => {
    const handleResize = () => {
      setIsConnectivityFilterMinimized(window.innerWidth <= 1200);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className={`giga-maps-app ${className}`}>
      <div className="mobile-global-header">
        <div className="mobile-global-header-logos">
          <img src="/img/isotipo_giga.png" alt="GIGA" className="mobile-global-header-logo" />
          <span className="mobile-global-header-separator">|</span>
          <img src="/img/isotipo_moai.png" alt="MOAI" className="mobile-global-header-logo" />
        </div>
        <div className="mobile-global-header-text">
          <h2 className="mobile-global-header-title">GIGA ITU</h2>
          <p className="mobile-global-header-subtitle">UNICEF Project Connect</p>
        </div>
        {onLogout && user && (
          <button 
            className="mobile-logout-button" 
            onClick={onLogout}
            title={`Sign out (${user})`}
          >
            <MdLogout size={16} />
          </button>
        )}
      </div>

      {/* Sidebar - Fixed Left Panel */}
      <div>
        <Sidebar
          activeLayers={activeLayers}
          onToggleLayer={toggleLayer}
          onToggleAllLayers={toggleAllLayers}
          heatLayerVisible={activeLayers.some((l) => l.id === 'climate-index' && l.visible)}
          onToggleHeatLayer={() => toggleLayer('climate-index')}
          onPriorityLevelChange={handlePriorityLevelChange}
          onChildPriorityChange={handleChildPriorityChange}
          towerKValue={towerKValue}
          onTowerKValueChange={handleTowerKValueChange}
          priorityLevels={priorityLevels}
          onCollapseChange={setIsSidebarCollapsed}
          onMobileHeightChange={setMobileSidebarHeightVh}
        />
      </div>

      <div
        className={`map-container ${isSidebarCollapsed ? 'mobile-sidebar-collapsed' : ''} ${!isConnectivityFilterMinimized ? 'connectivity-expanded' : ''}`}
        style={{
          '--mobile-bottom-offset': isSidebarCollapsed ? '40px' : `${mobileSidebarHeightVh}vh`,
        } as React.CSSProperties}
      >
        <div ref={mapContainer} className="map-canvas" />

        <MapControls
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onFitBounds={handleFitBounds}
          onToggleStyle={handleToggleStyle}
          onToggleConnectivityFilter={() => setIsConnectivityFilterMinimized(false)}
          onShowInfo={onShowInfo}
          showConnectivityFilterButton={isConnectivityFilterMinimized}
        />

        <Slider
          value={sliderValue}
          onChange={handleSliderChange}
          min={0}
          max={100}
          step={1}
          title="Index Value Filter"
          showLabels={true}
        />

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
          connectivityData={activeSchoolLayerData}
          isMinimized={isConnectivityFilterMinimized}
          onToggleMinimized={setIsConnectivityFilterMinimized}
        />

        <LoaderModal isVisible={isLoadingPriority} message="Loading priority data..." />

        <ConnectedSchoolsBanner
          count={connectedSchoolsCount}
          scoringAverage={connectedSchoolsScoringAverage}
          isVisible={showConnectedBanner}
          onClose={() => setShowConnectedBanner(false)}
        />

        {/* Loading Overlay */}
        {(isLoading || climateLoading || socialLoading || connectivityLoading) && (
          <div className="loading-overlay">
            <div className="loading-content">
              {isLoading ? (
                <>
                  <div className="loading-logos">
                    <img
                      src="/img/giga_logo.png"
                      alt="GIGA"
                      className="loading-logo loading-logo-white"
                    />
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
              <p className="error-title">Unable to load {mapError ? 'map' : 'data'}</p>
              <p className="error-message">
                {mapError || climateError || socialError || connectivityError}
              </p>
              <button onClick={() => window.location.reload()} className="error-button">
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
