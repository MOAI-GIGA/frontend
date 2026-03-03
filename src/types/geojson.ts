export type ConnectivityStatus = 'connected' | 'not_connected' | 'unknown';

/** Raw GeoJSON properties from the school data files. */
export interface SchoolProperties {
  'School Giga ID': string;
  'School Name': string;
  Longitude: number;
  Latitude: number;
  'Education Level': string;
  'Country ISO3 Code': string;
  'Country Name': string;
  'School Data Source': string | null;
  heat_1: number | null;
  HeatIDX_school: number | null;
  HeatIDX_school_100: number | null;
  connectivity_status: ConnectivityStatus;
}

export interface SchoolFeature {
  type: 'Feature';
  properties: SchoolProperties;
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
}

export interface SchoolsGeoJSON {
  type: 'FeatureCollection';
  name: string;
  crs: {
    type: 'name';
    properties: {
      name: string;
    };
  };
  features: SchoolFeature[];
}

/** Active state for the three connectivity toggles. */
export interface FilterState {
  connected: boolean;
  not_connected: boolean;
  unknown: boolean;
}

/** Return shape for the useGeoJSON hook. */
export interface UseGeoJSONReturn {
  data: SchoolsGeoJSON | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/** Enriched school properties used by the Tooltip component. */
export interface SchoolProperties {
  id: string;
  name: string;
  country: string;
  region: string;
  coordinates: [number, number];

  heatIndex?: number;
  povertyIndex?: number;
  aggregateIndex?: number;
  towerHeatIndex?: number;
  prioritySchoolIndex?: number;
  priorityTowerIndex?: number;

  connectivity?: string;
  educationLevel?: string;
  studentsCount?: number;
  hasElectricity?: boolean;
  hasInternet?: boolean;

  lastUpdated?: string;
  dataSource?: string;
}

/** Configuration for a toggleable map layer in the sidebar. */
export interface LayerConfig {
  id: string;
  name: string;
  description: string;
  color: string;
  dataPath: string;
  property: string;
  visible: boolean;
  minValue: number;
  maxValue: number;
  group?: 'priority' | 'other';
  layer?: 'school' | 'tower' | 'other';
  priorityLevel?: 1 | 2 | 3 | 4 | 5;
  isPriorityLayer?: boolean;
  lockedBy?: string; // ID of the priority layer that locked this layer
  parentId?: string; // ID of parent layer if this is a child
  children?: LayerConfig[]; // Child layers
  isIndependent?: boolean; // If true, layer won't be locked by priority layers
  abbreviation?: string; // 3-letter abbreviation for file naming (e.g., 'hea', 'geo', 'sho', 'hyd')
  icon?: string; // Icon identifier for the layer
}
