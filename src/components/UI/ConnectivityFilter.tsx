import React, { useMemo } from 'react';

interface ConnectivityFilterProps {
  connected: boolean;
  notConnected: boolean;
  unknown: boolean;
  onChange: (filters: { connected: boolean; notConnected: boolean; unknown: boolean }) => void;
  title?: string;
  connectivityData?: any;
}

const ConnectivityFilter: React.FC<ConnectivityFilterProps> = ({
  connected,
  notConnected,
  unknown,
  onChange,
  title = 'Connectivity Filter (Mock)',
  connectivityData,
}) => {

  // Calcular conteos de conectividad
  const connectivityCounts = useMemo(() => {
    if (!connectivityData?.features) {
      return { connected: 0, notConnected: 0, unknown: 0, total: 0 };
    }

    const counts = connectivityData.features.reduce(
      (acc: any, feature: any) => {
        const status = feature.properties?.connectivity_status;
        if (status === 'connected') acc.connected++;
        else if (status === 'not_connected') acc.notConnected++;
        else if (status === 'unknown') acc.unknown++;
        acc.total++;
        return acc;
      },
      { connected: 0, notConnected: 0, unknown: 0, total: 0 }
    );

    return counts;
  }, [connectivityData]);

  const handleFilterChange = (filterType: 'connected' | 'notConnected' | 'unknown', checked: boolean) => {
    const newFilters = {
      connected,
      notConnected,
      unknown,
      [filterType]: checked,
    };
    onChange(newFilters);
  };

  const getConnectivityColor = (type: 'connected' | 'notConnected' | 'unknown') => {
    switch (type) {
      case 'connected':
        return '#10b981'; // Verde
      case 'notConnected':
        return '#ef4444'; // Rojo
      case 'unknown':
        return '#0f0bf5'; // Azul
      default:
        return '#9ca3af';
    }
  };

  const getConnectivityLabel = (type: 'connected' | 'notConnected' | 'unknown') => {
    const count = type === 'connected' ? connectivityCounts.connected :
                  type === 'notConnected' ? connectivityCounts.notConnected : 
                  connectivityCounts.unknown;
    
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
    <div className="connectivity-filter-container">
      <div className="connectivity-filter-content">
        <div className="connectivity-filter-header">
          <span className="connectivity-filter-title">{title}</span>
        </div>
        
        <div className="connectivity-options">
          {(['connected', 'notConnected', 'unknown'] as const).map((filterType) => {
            const isChecked = filterType === 'connected' ? connected : 
                             filterType === 'notConnected' ? notConnected : unknown;
            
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
                    <div 
                      className="connectivity-dot"
                      style={{ backgroundColor: getConnectivityColor(filterType) }}
                    />
                    <span className="connectivity-label">{getConnectivityLabel(filterType)}</span>
                  </div>
                </label>
              </div>
            );
          })}
        </div>
        
        <p className="connectivity-description">
          Total schools: {connectivityCounts.total} | Showing: {(
            (connected ? connectivityCounts.connected : 0) +
            (notConnected ? connectivityCounts.notConnected : 0) +
            (unknown ? connectivityCounts.unknown : 0)
          )}
        </p>
      </div>
    </div>
  );
};

export default ConnectivityFilter;