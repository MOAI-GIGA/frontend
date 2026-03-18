import React from 'react';
import { MdAdd, MdRemove, MdMyLocation, MdLayers, MdInfo } from 'react-icons/md';
import { FaFilter } from 'react-icons/fa6';

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitBounds: () => void;
  onToggleStyle?: () => void;
  onToggleConnectivityFilter?: () => void;
  onShowInfo?: () => void;
  showConnectivityFilterButton?: boolean;
  className?: string;
}

const MapControls: React.FC<MapControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onFitBounds,
  onToggleStyle,
  onToggleConnectivityFilter,
  onShowInfo,
  showConnectivityFilterButton = false,
  className = '',
}) => {
  return (
    <div className={`map-controls ${className}`}>
      {/* Info Button (Mobile/Tablet) - Circular button above controls */}
      {onShowInfo && (
        <button
          className="info-button mobile-info-button"
          onClick={onShowInfo}
          title="Help & Information"
          aria-label="Open help and information"
        >
          <MdInfo size={20} />
        </button>
      )}

      {/* Zoom Controls */}
      <div className="map-control-group">
        <button
          className="map-control-button"
          onClick={onZoomIn}
          title="Zoom In"
          aria-label="Zoom in"
        >
          <MdAdd size={20} />
        </button>
        <button
          className="map-control-button"
          onClick={onZoomOut}
          title="Zoom Out"
          aria-label="Zoom out"
        >
          <MdRemove size={20} />
        </button>
      </div>

      {/* Navigation Controls */}
      <div className="map-control-group">
        <button
          className="map-control-button"
          onClick={onFitBounds}
          title="Fit to Data"
          aria-label="Fit map to data bounds"
        >
          <MdMyLocation size={20} />
        </button>

        {onToggleStyle && (
          <button
            className="map-control-button"
            onClick={onToggleStyle}
            title="Toggle Map Style"
            aria-label="Toggle between map styles"
            disabled={true}
            style={{ opacity: 0.5, cursor: 'not-allowed' }}
          >
            <MdLayers size={20} />
          </button>
        )}

        {/* Connectivity Filter Button (Mobile/Tablet) */}
        {showConnectivityFilterButton && onToggleConnectivityFilter && (
          <button
            className="map-control-button"
            onClick={onToggleConnectivityFilter}
            title="Open Filters"
            aria-label="Open connectivity filters"
          >
            <FaFilter size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default MapControls;
