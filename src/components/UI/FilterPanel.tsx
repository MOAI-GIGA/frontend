import React from 'react';
import type { FilterState } from '../../types';

interface FilterPanelProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ filters, onFilterChange }) => {
  const handleToggle = (key: keyof FilterState) => {
    onFilterChange({
      ...filters,
      [key]: !filters[key],
    });
  };

  const filterOptions = [
    {
      key: 'connected' as const,
      label: 'Conectadas',
      color: 'bg-green-500',
      lightColor: 'text-green-400',
      hoverBg: 'hover:bg-green-600',
      icon: '✓',
    },
    {
      key: 'not_connected' as const,
      label: 'Sin Conectar',
      color: 'bg-red-500',
      lightColor: 'text-red-400',
      hoverBg: 'hover:bg-red-600',
      icon: '✗',
    },
    {
      key: 'unknown' as const,
      label: 'Desconocido',
      color: 'bg-gray-500',
      lightColor: 'text-gray-400',
      hoverBg: 'hover:bg-gray-600',
      icon: '?',
    },
  ];

  return (
    <div
      className="absolute bottom-4 right-4 bg-black bg-opacity-85 text-white rounded-lg p-4 max-w-xs z-20 border border-cyan-500 border-opacity-30"
      style={{
        position: 'absolute',
        bottom: '16px',
        right: '16px',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        color: 'white',
        borderRadius: '8px',
        padding: '16px',
        maxWidth: '20rem',
        zIndex: 20,
        border: '1px solid rgba(0, 255, 255, 0.3)',
      }}
    >
      {/* Header */}
      <div className="mb-4" style={{ marginBottom: '16px' }}>
        <h3
          className="text-sm font-bold text-cyan-400 flex items-center space-x-2"
          style={{
            fontSize: '14px',
            fontWeight: 'bold',
            color: '#00ffff',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>Filtros</span>
        </h3>
        <div
          className="h-0.5 bg-gradient-to-r from-cyan-500 to-transparent mt-2 opacity-50"
          style={{
            height: '2px',
            background: 'linear-gradient(to right, #00ffff, transparent)',
            marginTop: '8px',
            opacity: 0.5,
          }}
        ></div>
      </div>

      {/* Filter Buttons */}
      <div className="space-y-2" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filterOptions.map((option) => (
          <button
            key={option.key}
            onClick={() => handleToggle(option.key)}
            className={`w-full px-4 py-2 rounded-md font-semibold transition-all flex items-center justify-between ${
              filters[option.key]
                ? `${option.color} shadow-lg opacity-100`
                : 'bg-gray-800 opacity-50'
            }`}
            style={{
              width: '100%',
              padding: '8px 16px',
              borderRadius: '6px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              backgroundColor: filters[option.key]
                ? option.key === 'connected'
                  ? '#10b981'
                  : option.key === 'not_connected'
                    ? '#ef4444'
                    : '#6b7280'
                : '#1f2937',
              opacity: filters[option.key] ? 1 : 0.5,
              transition: 'all 0.2s',
            }}
          >
            <div
              className="flex items-center space-x-2"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <span className="text-lg" style={{ fontSize: '18px' }}>
                {option.icon}
              </span>
              <span className="text-sm" style={{ fontSize: '14px' }}>
                {option.label}
              </span>
            </div>
            <span
              className="text-xs bg-black bg-opacity-40 px-2 py-1 rounded"
              style={{
                fontSize: '12px',
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                padding: '4px 8px',
                borderRadius: '4px',
              }}
            >
              {filters[option.key] ? 'Visible' : 'Oculto'}
            </span>
          </button>
        ))}
      </div>

      {/* Info */}
      <div
        className="mt-4 pt-3 border-t border-gray-700"
        style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #374151' }}
      >
        <p
          className="text-xs text-gray-400 text-center"
          style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center' }}
        >
          {Object.values(filters).filter(Boolean).length} filtro(s) activo(s)
        </p>
      </div>
    </div>
  );
};

export default FilterPanel;
