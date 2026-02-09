import React from 'react';

interface ConnectivityFilterProps {
  connected: boolean;
  notConnected: boolean;
  unknown: boolean;
  onChange: (filters: { connected: boolean; notConnected: boolean; unknown: boolean }) => void;
  title?: string;
}

const ConnectivityFilter: React.FC<ConnectivityFilterProps> = ({
  connected,
  notConnected,
  unknown,
  onChange,
  title = 'Connectivity Filter',
}) => {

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
    switch (type) {
      case 'connected':
        return 'Connected';
      case 'notConnected':
        return 'Not Connected';
      case 'unknown':
        return 'Unknown';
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
          Filter schools by connectivity status
        </p>
      </div>
    </div>
  );
};

export default ConnectivityFilter;