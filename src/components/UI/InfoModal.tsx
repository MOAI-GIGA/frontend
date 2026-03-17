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
              This application visualizes priority indices for school connectivity based on climate
              risk, social vulnerability, and infrastructure accessibility across Mozambique.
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
                towers. Select 50, 200, or 400 to set the total number of towers to install.
              </li>
            </ul>
            <p className="info-text info-hint">
              Toggle these layers to visualize priority areas. Assign each axis a priority level to
              customize the calculation.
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
                <strong>Climate Index:</strong> Extreme heat, geological, shocks, and hydrological
                factors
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
              These layers are available when no Priority Layer is active. When a parent priority
              layer is enabled and set to <strong>High</strong>, its sub-indices become available
              with the same constraint rules (exactly one High or all Medium).
            </p>
          </section>

          <section className="info-section">
            <div className="info-icon-header">
              <MdTune size={20} />
              <h3 className="info-section-title">Controls</h3>
            </div>
            <ul className="info-list">
              <li>
                <strong>Index Selector (bottom center):</strong> Adjust the global priority
                threshold to filter visible schools.
              </li>
              <li>
                <strong>Connectivity Filter (bottom right):</strong> Filter schools by connectivity
                status (connected, disconnected, unknown).
              </li>
              <li>
                <strong>Map Controls (top right):</strong> Zoom in/out and reset view.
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
                Enable a <strong>Priority Layer</strong> from the sidebar menu.
              </li>
              <li>
                Assign each axis a priority level — <strong>Low</strong>, <strong>Medium</strong>,
                or <strong>High</strong>. Exactly one axis must be High at all times (unless all are
                set to Medium). Setting Low requires another axis to already be High.
              </li>
              <li>
                When an axis is set to <strong>High</strong>, its sub-indices become available for
                individual weighting (max one High per group). Setting a sub-index to Low
                auto-adjusts the group to keep exactly one High.
              </li>
              <li>
                Use the <strong>Index Selector</strong> to filter schools by threshold value
                (0–100).
              </li>
              <li>
                Apply <strong>connectivity filters</strong> to focus on specific school types.
              </li>
              <li>
                Click on map markers to view detailed information about schools or tower locations.
              </li>
              <li>
                For the Optimal Tower Network, select <strong>50</strong>, <strong>200</strong>, or{' '}
                <strong>400</strong> to set the total number of towers.
              </li>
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
