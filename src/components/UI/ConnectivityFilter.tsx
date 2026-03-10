import React, { useMemo, useState, useEffect } from 'react';
import { MdSchool } from 'react-icons/md';
import { TbPlugConnected } from 'react-icons/tb';
import { FaFilter } from 'react-icons/fa6';

interface FilterState {
  [key: string]: boolean;
}

interface FiltersComponentProps {
  connected: boolean;
  notConnected: boolean;
  unknown: boolean;
  electricityConnected: boolean;
  electricityNotConnected: boolean;
  electricityUnknown: boolean;
  educationLevel: FilterState;
  onChange: (filters: { connected: boolean; notConnected: boolean; unknown: boolean }) => void;
  onElectricityChange: (filters: {
    electricityConnected: boolean;
    electricityNotConnected: boolean;
    electricityUnknown: boolean;
  }) => void;
  onEducationChange: (filters: FilterState) => void;
  connectivityData?: any;
  isMinimized?: boolean;
  onToggleMinimized?: (minimized: boolean) => void;
}

const ConnectivityFilter: React.FC<FiltersComponentProps> = ({
  connected,
  notConnected,
  unknown,
  electricityConnected,
  electricityNotConnected,
  electricityUnknown,
  educationLevel,
  onChange,
  onElectricityChange,
  onEducationChange,
  connectivityData,
  isMinimized = true,
  onToggleMinimized,
}) => {
  const [connectivityCollapsed, setConnectivityCollapsed] = useState(true);
  const [electricityCollapsed, setElectricityCollapsed] = useState(true);
  const [educationCollapsed, setEducationCollapsed] = useState(true);

  const connectivityCounts = useMemo(() => {
    if (!connectivityData?.features) {
      return { connected: 0, notConnected: 0, unknown: 0, total: 0 };
    }

    // Debug: Log first feature to verify fields exist
    if (connectivityData.features.length > 0) {
      const sample = connectivityData.features[0].properties;
      console.log('ConnectivityFilter data sample:', {
        hasConnectivity: 'connectivity' in sample,
        hasElectricity: 'electricity_availability' in sample,
        hasEducation: 'education_level' in sample,
        sample: sample,
      });
    }

    const counts = connectivityData.features.reduce(
      (acc: any, feature: any) => {
        const status = feature.properties?.connectivity;
        if (status === 'Yes') acc.connected++;
        else if (status === 'No') acc.notConnected++;
        else if (status === 'Unknown' || status === null || status === undefined) acc.unknown++;
        acc.total++;
        return acc;
      },
      { connected: 0, notConnected: 0, unknown: 0, total: 0 },
    );

    return counts;
  }, [connectivityData]);

  const electricityCounts = useMemo(() => {
    if (!connectivityData?.features) {
      return { connected: 0, notConnected: 0, unknown: 0, total: 0 };
    }

    const counts = connectivityData.features.reduce(
      (acc: any, feature: any) => {
        const electricity = feature.properties?.electricity_availability;
        if (electricity === 'Yes') acc.connected++;
        else if (electricity === 'No') acc.notConnected++;
        else acc.unknown++; // null o undefined
        acc.total++;
        return acc;
      },
      { connected: 0, notConnected: 0, unknown: 0, total: 0 },
    );

    return counts;
  }, [connectivityData]);

  // Extract unique education_level values and their occurrence counts
  const educationLevelData = useMemo(() => {
    if (!connectivityData?.features) {
      return { levels: [], counts: {} };
    }

    const levelCounts: { [key: string]: number } = {};
    const levels = new Set<string>();

    connectivityData.features.forEach((feature: any) => {
      const level = feature.properties?.education_level;
      if (level && level !== 'null' && level !== '') {
        levels.add(level);
        levelCounts[level] = (levelCounts[level] || 0) + 1;
      }
    });

    return {
      levels: Array.from(levels).sort(),
      counts: levelCounts,
    };
  }, [connectivityData]);

  // Auto-select all education levels on first data load
  useEffect(() => {
    if (connectivityData?.features && Object.keys(educationLevel).length === 0) {
      const initialFilters: FilterState = {};
      educationLevelData.levels.forEach((level) => {
        initialFilters[level] = true;
      });
      if (Object.keys(initialFilters).length > 0) {
        onEducationChange(initialFilters);
      }
    }
  }, [educationLevelData, connectivityData?.features]);

  // Cross-filter count: schools matching all active filters simultaneously
  const filteredCounts = useMemo(() => {
    if (!connectivityData?.features) {
      return 0;
    }

    let count = 0;
    let debugSample: any = null;

    // Check if any filters are active in each category
    const hasConnectivityFilter = connected || notConnected || unknown;
    const hasElectricityFilter =
      electricityConnected || electricityNotConnected || electricityUnknown;
    const hasEducationFilter = Object.values(educationLevel).some((v) => v);

    connectivityData.features.forEach((feature: any) => {
      // Connectivity filter: if no options selected, accept all; otherwise apply filter
      let connectivityMatch = true;
      if (hasConnectivityFilter) {
        const connectivity = feature.properties?.connectivity;
        connectivityMatch =
          (connected && connectivity === 'Yes') ||
          (notConnected && connectivity === 'No') ||
          (unknown &&
            (connectivity === 'Unknown' || connectivity === null || connectivity === undefined));
      }

      if (!connectivityMatch) return;

      // Electricity filter: if no options selected, accept all; otherwise apply filter
      let electricityMatch = true;
      if (hasElectricityFilter) {
        const electricity = feature.properties?.electricity_availability;
        electricityMatch =
          (electricityConnected && electricity === 'Yes') ||
          (electricityNotConnected && electricity === 'No') ||
          (electricityUnknown && (!electricity || electricity === null));
      }

      if (!electricityMatch) return;

      // Education filter: if no options selected, accept all; otherwise apply filter
      let educationMatch = true;
      if (hasEducationFilter) {
        const level = feature.properties?.education_level;
        educationMatch = Object.keys(educationLevel).some(
          (key) => educationLevel[key] && level === key,
        );
      }

      if (!educationMatch) return;

      count++;
      if (!debugSample) {
        debugSample = {
          connectivity: feature.properties?.connectivity,
          electricity: feature.properties?.electricity_availability,
          level: feature.properties?.education_level,
        };
      }
    });

    console.log('Filtered count:', {
      total: connectivityData.features.length,
      filtered: count,
      filtersActive: {
        connectivity: hasConnectivityFilter,
        electricity: hasElectricityFilter,
        education: hasEducationFilter,
      },
      filters: {
        connectivity: { connected, notConnected, unknown },
        electricity: { electricityConnected, electricityNotConnected, electricityUnknown },
        education: educationLevel,
      },
      sampleMatch: debugSample,
    });

    return count;
  }, [
    connectivityData,
    connected,
    notConnected,
    unknown,
    electricityConnected,
    electricityNotConnected,
    electricityUnknown,
    educationLevel,
  ]);

  const handleFilterChange = (
    filterType: 'connected' | 'notConnected' | 'unknown',
    checked: boolean,
  ) => {
    const newFilters = {
      connected,
      notConnected,
      unknown,
      [filterType]: checked,
    };
    onChange(newFilters);
  };

  const handleElectricityFilterChange = (
    filterType: 'electricityConnected' | 'electricityNotConnected' | 'electricityUnknown',
    checked: boolean,
  ) => {
    const newFilters = {
      electricityConnected,
      electricityNotConnected,
      electricityUnknown,
      [filterType]: checked,
    };
    onElectricityChange(newFilters);
  };

  const handleEducationChange = (level: string, checked: boolean) => {
    const newFilters = {
      ...educationLevel,
      [level]: checked,
    };
    onEducationChange(newFilters);
  };

  const getConnectivityLabel = (type: 'connected' | 'notConnected' | 'unknown') => {
    const count =
      type === 'connected'
        ? connectivityCounts.connected
        : type === 'notConnected'
          ? connectivityCounts.notConnected
          : connectivityCounts.unknown;

    switch (type) {
      case 'connected':
        return `Connected (${count})`;
      case 'notConnected':
        return `Not Connected (${count})`;
      case 'unknown':
        return `Unknown (${count})`;
      default:
        return '';
    }
  };

  return (
    <div
      className={`connectivity-filter-container ${isMinimized ? 'connectivity-filter-minimized' : 'connectivity-filter-expanded'}`}
    >
      {isMinimized ? null : (
        <>
          {/* Navbar estilo Sidebar */}
          <div className="filters-navbar">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaFilter size={12} color="white" />
                <h2 className="filters-navbar-title">Filters</h2>
              </div>
              <button
                onClick={() => onToggleMinimized?.(true)}
                className="connectivity-filter-close"
                title="Close Filters"
                aria-label="Close filters"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M15 5L5 15M5 5L15 15"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="connectivity-filter-content">
            {/* Schools Connectivity Section */}
            <div
              className="connectivity-filter-header"
              onClick={() => setConnectivityCollapsed(!connectivityCollapsed)}
              style={{
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {
                  <img
                    src="/icons/house.svg"
                    alt="Schools"
                    style={{ width: '16px', height: '16px', filter: 'brightness(0) invert(1)' }}
                  />
                }
                <span className="connectivity-filter-title">Schools Connectivity</span>
              </div>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                style={{
                  transform: connectivityCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <path
                  d="M4 6L8 10L12 6"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {!connectivityCollapsed && (
              <div className="connectivity-options">
                {(['connected', 'notConnected', 'unknown'] as const).map((filterType) => {
                  const isChecked =
                    filterType === 'connected'
                      ? connected
                      : filterType === 'notConnected'
                        ? notConnected
                        : unknown;

                  return (
                    <div key={filterType} className="connectivity-option">
                      <label className="connectivity-checkbox-label">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => handleFilterChange(filterType, e.target.checked)}
                          className="connectivity-checkbox-input"
                        />
                        <div className="connectivity-checkbox-custom">
                          {isChecked && (
                            <div className="connectivity-checkbox-check">
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path
                                  d="M2 6L5 9L10 3"
                                  stroke="white"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="connectivity-option-info">
                          <span className="connectivity-label">
                            {getConnectivityLabel(filterType)}
                          </span>
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Electricity Availability Filter */}
            <div
              className="connectivity-filter-header"
              onClick={() => setElectricityCollapsed(!electricityCollapsed)}
              style={{
                marginTop: '4px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {<TbPlugConnected size={16} color="white" />}

                <span className="connectivity-filter-title">Electricity Availability</span>
              </div>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                style={{
                  transform: electricityCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <path
                  d="M4 6L8 10L12 6"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {!electricityCollapsed && (
              <div className="connectivity-options">
                {(
                  [
                    { key: 'electricityConnected', label: 'Yes' },
                    { key: 'electricityNotConnected', label: 'No' },
                    { key: 'electricityUnknown', label: 'Unknown' },
                  ] as const
                ).map(({ key, label }) => {
                  const isChecked =
                    key === 'electricityConnected'
                      ? electricityConnected
                      : key === 'electricityNotConnected'
                        ? electricityNotConnected
                        : electricityUnknown;
                  const count =
                    key === 'electricityConnected'
                      ? electricityCounts.connected
                      : key === 'electricityNotConnected'
                        ? electricityCounts.notConnected
                        : electricityCounts.unknown;

                  return (
                    <div key={key} className="connectivity-option">
                      <label className="connectivity-checkbox-label">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => handleElectricityFilterChange(key, e.target.checked)}
                          className="connectivity-checkbox-input"
                        />
                        <div className="connectivity-checkbox-custom">
                          {isChecked && (
                            <div className="connectivity-checkbox-check">
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path
                                  d="M2 6L5 9L10 3"
                                  stroke="white"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="connectivity-option-info">
                          <span className="connectivity-label">
                            {label} ({count})
                          </span>
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Education Level Section */}
            <div
              className="connectivity-filter-header"
              onClick={() => setEducationCollapsed(!educationCollapsed)}
              style={{
                marginTop: '4px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {<MdSchool size={16} color="white" />}
                <span className="connectivity-filter-title">Education Level</span>
              </div>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                style={{
                  transform: educationCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <path
                  d="M4 6L8 10L12 6"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {!educationCollapsed && (
              <div className="connectivity-options">
                {educationLevelData.levels.map((level) => {
                  const isChecked = educationLevel[level] || false;
                  const count = educationLevelData.counts[level] || 0;

                  return (
                    <div key={level} className="connectivity-option">
                      <label className="connectivity-checkbox-label">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => handleEducationChange(level, e.target.checked)}
                          className="connectivity-checkbox-input"
                        />
                        <div className="connectivity-checkbox-custom">
                          {isChecked && (
                            <div className="connectivity-checkbox-check">
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path
                                  d="M2 6L5 9L10 3"
                                  stroke="white"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="connectivity-option-info">
                          <span className="connectivity-label">
                            {level} ({count})
                          </span>
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Final Summary - muestra total de todas las escuelas y las que se muestran según los 3 filtros */}
            <p
              className="connectivity-description"
              style={{
                marginTop: '8px',
                borderTop: '1px solid rgba(255,255,255,0.2)',
                paddingTop: '6px',
              }}
            >
              Total schools: {connectivityCounts.total} | Showing: {filteredCounts}
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default ConnectivityFilter;
