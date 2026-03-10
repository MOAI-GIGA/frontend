import React from 'react';
import { MdClose, MdLayers, MdSchool, MdCellTower, MdTune } from 'react-icons/md';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="info-modal-overlay" onClick={onClose}>
      <div className="info-modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="info-modal-header">
          <h2 className="info-modal-title">MOAI | GIGA - User Guide</h2>
          <button className="info-modal-close" onClick={onClose} title="Close">
            <MdClose size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="info-modal-body">
          <section className="info-section">
            <h3 className="info-section-title">Welcome to MOAI | GIGA - Mozambique</h3>
            <p className="info-text">
              This application visualizes priority indices for school connectivity based on multiple
              factors including climate, social conditions, and accessibility metrics.
            </p>
          </section>

          <section className="info-section">
            <div className="info-icon-header">
              <MdLayers size={20} />
              <h3 className="info-section-title">Priority Layers</h3>
            </div>
            <ul className="info-list">
              <li>
                <strong>Priority School Index:</strong> Composite priority score for schools based
                on climate, social, and accessibility factors.
              </li>
              <li>
                <strong>Optimal Tower Network:</strong> Recommended locations for new connectivity
                towers (K=50 or K=200 clusters).
              </li>
            </ul>
            <p className="info-text info-hint">
              Toggle these layers to visualize priority areas. Modify layer weights to customize the
              priority calculation based on your focus areas.
            </p>
          </section>

          <section className="info-section">
            <div className="info-icon-header">
              <MdSchool size={20} />
              <h3 className="info-section-title">Secondary Layers</h3>
            </div>
            <p className="info-text">
              Explore detailed sub-indices organized into three categories:
            </p>
            <ul className="info-list">
              <li>
                <strong>Climate Index:</strong> Heat, geological, shocks, and hydrological factors
              </li>
              <li>
                <strong>Social Index:</strong> Poverty and nutritional indicators
              </li>
              <li>
                <strong>Accessibility Index:</strong> Health, power, and road access metrics
              </li>
              <li>
                <strong>Existing Towers:</strong> Current connectivity infrastructure locations
              </li>
            </ul>
            <p className="info-text info-hint">
              These layers are available when no Priority Layer is active. You can adjust their
              weights (3 or 5) when a priority layer is enabled.
            </p>
          </section>

          <section className="info-section">
            <div className="info-icon-header">
              <MdTune size={20} />
              <h3 className="info-section-title">Controls</h3>
            </div>
            <ul className="info-list">
              <li>
                <strong>Slider (bottom center):</strong> Adjust the global priority threshold to
                filter visible schools.
              </li>
              <li>
                <strong>Connectivity Filter (bottom right):</strong> Filter schools by connectivity
                status (connected, disconnected, unknown).
              </li>
              <li>
                <strong>Map Controls (top right):</strong> Zoom in/out, reset view, and change base
                map style.
              </li>
            </ul>
          </section>

          <section className="info-section">
            <div className="info-icon-header">
              <MdCellTower size={20} />
              <h3 className="info-section-title">How to Use</h3>
            </div>
            <ol className="info-list">
              <li>
                Start by enabling a <strong>Priority Layer</strong> from the sidebar menu.
              </li>
              <li>
                Adjust layer weights (3 or 5) to customize the priority calculation based on your
                focus areas.
              </li>
              <li>
                Use the <strong>slider</strong> to filter schools by threshold values (0-100).
              </li>
              <li>
                Apply <strong>connectivity filters</strong> to focus on specific school types.
              </li>
              <li>
                Click on map markers to view detailed information about schools or tower locations.
              </li>
              <li>For Optimal Tower Network, select K=50 or K=200 to adjust cluster density.</li>
            </ol>
          </section>

          <section className="info-section info-footer">
            <p className="info-text-small">
              <strong>GIGA-UNICEF-ITU | MOAI Analytics</strong>
            </p>
            <p className="info-text-small">
              Data visualization for school connectivity prioritization and infrastructure planning.
            </p>
            <button className="info-modal-ok-button" onClick={onClose}>
              Ok
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

export default InfoModal;
