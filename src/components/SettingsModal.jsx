import React from 'react';

const SettingsModal = ({ show, onClose, settings, setSettings }) => {
    if (!show) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content animate-slide-up">
                <button className="btn-close" onClick={onClose}>&times;</button>
                <h2 style={{ marginBottom: '2rem' }}>Paramètres Business</h2>
                <div className="form-group">
                    <label>Nom de la Société</label>
                    <input
                        value={settings.companyName}
                        onChange={e => setSettings({ ...settings, companyName: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label>Votre Nom</label>
                    <input
                        value={settings.contactName}
                        onChange={e => setSettings({ ...settings, contactName: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label>Téléphone WhatsApp (Signature)</label>
                    <input
                        value={settings.phone}
                        onChange={e => setSettings({ ...settings, phone: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label>Email par défaut</label>
                    <input
                        value={settings.email}
                        onChange={e => setSettings({ ...settings, email: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label>Modèle de Message</label>
                    <textarea
                        rows="4"
                        value={settings.messageTemplate}
                        onChange={e => setSettings({ ...settings, messageTemplate: e.target.value })}
                    />
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                        Variables : &#123;name&#125;, &#123;company&#125;, &#123;products&#125;
                    </p>
                </div>
                <button className="btn-search" style={{ width: '100%', padding: '1rem' }} onClick={onClose}>
                    Enregistrer
                </button>
            </div>
        </div>
    );
};

export default SettingsModal;
