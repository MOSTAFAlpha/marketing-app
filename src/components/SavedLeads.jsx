import React, { useState } from 'react';

const SavedLeads = ({ savedLeads, setSavedLeads, onAction }) => {
    const [selectedLeads, setSelectedLeads] = useState(new Set());

    const toggleSelect = (link) => {
        const newSelected = new Set(selectedLeads);
        if (newSelected.has(link)) {
            newSelected.delete(link);
        } else {
            newSelected.add(link);
        }
        setSelectedLeads(newSelected);
    };

    const handleExport = () => {
        if (selectedLeads.size === 0) return;

        // Perform export logic here or pass up to parent
        onAction('export', Array.from(selectedLeads));
    };

    const getDomain = (url) => {
        try {
            return new URL(url).hostname.replace('www.', '');
        } catch {
            return url;
        }
    };

    if (!savedLeads || savedLeads.length === 0) {
        return (
            <div className="welcome-section animate-slide-up">
                <span className="welcome-icon">📂</span>
                <h2>Aucun lead sauvegardé</h2>
                <p>Sauvegardez des fournisseurs intéressants pour les retrouver ici.</p>
            </div>
        );
    }

    return (
        <div className="results animate-slide-up" style={{ paddingBottom: '10rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 className="results-title">
                    {savedLeads.length} Leads Sauvegardés
                </h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn-action"
                        onClick={() => onAction('export_all')}
                    >
                        📊 Tout Exporter (CSV)
                    </button>
                    {selectedLeads.size > 0 && (
                        <button
                            className="btn-action btn-whatsapp"
                            onClick={handleExport}
                        >
                            📊 Exporter la sélection
                        </button>
                    )}
                </div>
            </div>

            <div className="google-results">
                {savedLeads.map((item, index) => {
                    const isSelected = selectedLeads.has(item.link);
                    return (
                        <div
                            key={index}
                            className={`google-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleSelect(item.link)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="select-indicator"></div>
                            <div className="google-image-container">
                                {item.image ? (
                                    <img src={item.image} alt="" className="google-image" />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', color: 'var(--text-dim)', fontSize: '2rem' }}>
                                        🏢
                                    </div>
                                )}
                            </div>
                            <div className="google-content">
                                <span className="source-badge">🌐 {getDomain(item.link)}</span>
                                <a href={item.link} target="_blank" rel="noopener noreferrer" className="google-title" onClick={e => e.stopPropagation()}>
                                    {item.title}
                                </a>
                                <div style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {item.phones?.map(p => <span key={p} style={{ background: '#25d36622', color: '#25d366', padding: '0.2rem 0.5rem', borderRadius: '0.5rem', fontSize: '0.8rem' }}>📱 {p}</span>)}
                                    {item.emails?.map(e => <span key={e} style={{ background: '#6366f122', color: '#6366f1', padding: '0.2rem 0.5rem', borderRadius: '0.5rem', fontSize: '0.8rem' }}>📧 {e}</span>)}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

export default SavedLeads;
