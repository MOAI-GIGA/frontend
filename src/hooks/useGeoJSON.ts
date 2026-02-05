import { useState, useEffect, useCallback } from 'react';
import type { SchoolsGeoJSON, UseGeoJSONReturn, ConnectivityStatus } from '../types';

/**
 * Simulate connectivity status for schools
 */
const getRandomConnectivityStatus = (): ConnectivityStatus => {
  const statuses: ConnectivityStatus[] = ['connected', 'not_connected', 'unknown'];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

/**
 * Custom hook to fetch and manage GeoJSON data
 * @param url - URL to fetch the GeoJSON file from
 * @returns Object with data, loading state, error, and refetch function
 */
const useGeoJSON = (url: string): UseGeoJSONReturn => {
  const [data, setData] = useState<SchoolsGeoJSON | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch GeoJSON data from the provided URL
   */
  const fetchData = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      console.log(`🌍 Fetching GeoJSON from: ${url}`);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      // Accept JSON, GeoJSON, and text/plain content types
      const isAcceptableContentType = contentType && (
        contentType.includes('application/json') || 
        contentType.includes('application/geo+json') ||
        contentType.includes('text/plain')
      );

      if (!isAcceptableContentType) {
        console.warn(`⚠️ Unexpected content type: ${contentType}. Proceeding anyway...`);
      }

      const geojsonData: SchoolsGeoJSON = await response.json();

      // Basic validation of GeoJSON structure
      if (!geojsonData || geojsonData.type !== 'FeatureCollection') {
        throw new Error('Invalid GeoJSON: Missing FeatureCollection type');
      }

      if (!Array.isArray(geojsonData.features)) {
        throw new Error('Invalid GeoJSON: Features must be an array');
      }

      // Add simulated connectivity status to each feature
      geojsonData.features.forEach(feature => {
        (feature.properties as any).connectivity_status = getRandomConnectivityStatus();
      });

      console.log(`✅ GeoJSON loaded successfully!`);
      console.log(`📊 Data summary:`, {
        type: geojsonData.type,
        name: geojsonData.name || 'Unnamed',
        totalFeatures: geojsonData.features.length,
        firstFeature: geojsonData.features[0] || null,
        sampleProperties: geojsonData.features[0]?.properties || null
      });

      // Log data structure for development verification
      if (geojsonData.features.length > 0) {
        const sample = geojsonData.features[0];
        console.log(`🏫 Sample school data:`, {
          schoolName: sample.properties['School Name'],
          country: sample.properties['Country Name'],
          heatIndex: sample.properties['HeatIDX_school_100'],
          coordinates: sample.geometry.coordinates
        });
      }

      setData(geojsonData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('❌ Error loading GeoJSON:', errorMessage);
      setError(errorMessage);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [url]);

  /**
   * Refetch data - useful for retrying failed requests
   */
  const refetch = useCallback(async (): Promise<void> => {
    console.log('🔄 Refetching GeoJSON data...');
    await fetchData();
  }, [fetchData]);

  // Fetch data on mount and when URL changes
  useEffect(() => {
    if (url) {
      fetchData();
    } else {
      setError('No URL provided for GeoJSON fetch');
      setLoading(false);
    }
  }, [fetchData, url]);

  return {
    data,
    loading,
    error,
    refetch
  };
};

export default useGeoJSON;