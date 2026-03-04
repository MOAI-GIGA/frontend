import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import useGeoJSON from '../../hooks/useGeoJSON';

const mockGeoJSON = {
  type: 'FeatureCollection',
  name: 'test',
  crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' } },
  features: [
    {
      type: 'Feature',
      properties: {
        'School Giga ID': 'test-001',
        'School Name': 'Test School',
        Longitude: 35.0,
        Latitude: -15.0,
        'Education Level': 'Primary',
        'Country ISO3 Code': 'MOZ',
        'Country Name': 'Mozambique',
        'School Data Source': null,
        heat_1: 0.5,
        HeatIDX_school: 50,
        HeatIDX_school_100: 50,
      },
      geometry: { type: 'Point', coordinates: [35.0, -15.0] },
    },
  ],
};

describe('useGeoJSON', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns loading state initially', () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      () => new Promise(() => {}), // never resolves
    );
    const { result } = renderHook(() => useGeoJSON('/data/test.geojson'));
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('loads and validates GeoJSON data', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => structuredClone(mockGeoJSON),
    } as Response);

    const { result } = renderHook(() => useGeoJSON('/data/test.geojson'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).not.toBeNull();
    expect(result.current.data!.features).toHaveLength(1);
    expect(result.current.error).toBeNull();
  });

  it('loads valid GeoJSON data', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => structuredClone(mockGeoJSON),
    } as Response);

    const { result } = renderHook(() => useGeoJSON('/data/test.geojson'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    // Verify data contains connectivity field from actual GeoJSON
    const feature = result.current.data!.features[0];
    expect(feature.properties.connectivity).toBeDefined();
    expect(['Yes', 'No', 'Unknown']).toContain(feature.properties.connectivity);
  });

  it('handles HTTP errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    } as Response);

    const { result } = renderHook(() => useGeoJSON('/data/missing.geojson'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toContain('404');
    expect(result.current.data).toBeNull();
  });

  it('rejects invalid GeoJSON (missing FeatureCollection)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ type: 'Feature' }),
    } as Response);

    const { result } = renderHook(() => useGeoJSON('/data/bad.geojson'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toContain('FeatureCollection');
  });

  it('sets error when URL is empty', async () => {
    const { result } = renderHook(() => useGeoJSON(''));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBeTruthy();
  });

  it('supports refetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => structuredClone(mockGeoJSON),
    } as Response);

    const { result } = renderHook(() => useGeoJSON('/data/test.geojson'));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.refetch();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
