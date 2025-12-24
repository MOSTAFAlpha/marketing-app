import React from 'react';

const ResultCard = ({ item, info, selected, onToggle, getDomain, index }) => {
    const displayImage = info?.product?.image || item.image;
    const displayTitle = info?.product?.title || item.title;
    const displayPrice = info?.product?.price;

    return (
        <div
            className={`google-item ${selected ? 'selected' : ''}`}
            style={{ animationDelay: `${index * 0.1}s`, cursor: 'pointer' }}
            onClick={() => onToggle(item)}
        >
            <div className="select-indicator"></div>
            <div className="google-image-container">
                {displayImage ? (
                    <img src={displayImage} alt="" className="google-image" />
                ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', color: 'var(--text-dim)', fontSize: '2rem' }}>
                        🏢
                    </div>
                )}
            </div>
            <div className="google-content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '5px' }}>
                    <span className="source-badge">🌐 {getDomain(item.link)}</span>
                    {info && !info.loading && (
                        <span className="source-badge" style={{
                            background: info.relevance > 0.5 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: info.relevance > 0.5 ? '#10b981' : '#ef4444'
                        }}>
                            {Math.round(info.relevance * 100)}% Match
                        </span>
                    )}
                    {info?.loading && <div className="shimmer" style={{ width: '20px', height: '20px', margin: 0 }}></div>}
                </div>
                <a href={item.link} target="_blank" rel="noopener noreferrer" className="google-title" onClick={e => e.stopPropagation()}>
                    {displayTitle}
                </a>
                {displayPrice && (
                    <div style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: '1.2rem', margin: '0.5rem 0' }}>
                        {displayPrice}
                    </div>
                )}
                <p className="google-snippet">{item.snippet}</p>

                {info && !info.loading && (
                    <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {info.phones?.slice(0, 2).map(p => <span key={p} style={{ background: '#25d36622', color: '#25d366', padding: '0.2rem 0.5rem', borderRadius: '0.5rem', fontSize: '0.8rem' }}>📱 {p}</span>)}
                        {info.emails?.slice(0, 1).map(e => <span key={e} style={{ background: '#6366f122', color: '#6366f1', padding: '0.2rem 0.5rem', borderRadius: '0.5rem', fontSize: '0.8rem' }}>📧 {e}</span>)}
                        {!info.phones?.length && !info.emails?.length && <span style={{ opacity: 0.5, fontSize: '0.8rem' }}>Extraction contacts...</span>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResultCard;
