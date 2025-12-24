import React from 'react';

const ActionFloatingBar = ({ selectedCount, onAction }) => {
    return (
        <div className={`selection-bar ${selectedCount > 0 ? 'active' : ''}`}>
            <div className="selection-info">
                {selectedCount} fournisseur(s) sélectionné(s)
            </div>
            <div className="selection-actions">
                <button className="btn-action btn-whatsapp" onClick={() => onAction('whatsapp')}>
                    <span>🟢</span> WhatsApp Bulk
                </button>
                <button className="btn-action btn-email" onClick={() => onAction('email')}>
                    <span>📧</span> Email Bulk
                </button>
                <button className="btn-action" onClick={() => onAction('save')}>
                    <span>💾</span> Sauvegarder
                </button>
            </div>
        </div>
    );
};

export default ActionFloatingBar;
