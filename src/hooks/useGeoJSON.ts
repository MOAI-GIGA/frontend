import { useState, useEffect, useCallback } from 'react';
import type { SchoolsGeoJSON, UseGeoJSONReturn } from '../types';

/**
 * Fetch and manage GeoJSON school data from a static URL.
 * Validates the FeatureCollection structure.
 *
 * @param url - Public path to the GeoJSON file
 * @returns Loading state, parsed data, error message, and refetch callback
 */
const useGeoJSON = (url: string): UseGeoJSONReturn => {
  const [data, setData] = useState<SchoolsGeoJSON | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      console.info(`[GeoJSON] Loading: ${url}`);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      // Accept JSON, GeoJSON, and plain text content types
      const isAcceptableContentType =
        contentType &&
        (contentType.includes('application/json') ||
          contentType.includes('application/geo+json') ||
          contentType.includes('text/plain'));

      if (!isAcceptableContentType) {
        throw new Error(`Unexpected content type: ${contentType || 'unknown'}`);
      }

      const geojsonData: SchoolsGeoJSON = await response.json();

      // Basic validation of GeoJSON structure
      if (!geojsonData || geojsonData.type !== 'FeatureCollection') {
        throw new Error('Invalid GeoJSON: Missing FeatureCollection type');
      }

      if (!Array.isArray(geojsonData.features)) {
        throw new Error('Invalid GeoJSON: Features must be an array');
      }

      setData(geojsonData);
      console.info(`[GeoJSON] Loaded: ${url} (${geojsonData.features.length} features)`);
      if (geojsonData.features.length === 0) {
        console.warn(`[GeoJSON] Loaded empty FeatureCollection: ${url}`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error(`[GeoJSON] Error for ${url}: ${errorMessage}`);
      setError(errorMessage);
      // Keep last valid data to avoid empty map state on transient/path errors.
    } finally {
      setLoading(false);
    }
  }, [url]);

  const refetch = useCallback(async (): Promise<void> => {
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
    refetch,
  };
};

export default useGeoJSON;
