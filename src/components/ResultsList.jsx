import React from 'react';
import ResultCard from './ResultCard';

const ResultsList = ({ results, contacts, selectedItems, toggleSelect, getDomain }) => {
    if (!results) return null;

    return (
        <div className="results animate-slide-up" style={{ paddingBottom: '10rem' }}>
            <h2 className="results-title">
                {results.items?.length || 0} résultats pour "{results.query}"
            </h2>

            {results.items?.length > 0 ? (
                <div className="google-results">
                    {results.items.map((item, index) => (
                        <ResultCard
                            key={index}
                            index={index}
                            item={item}
                            info={contacts[item.link]}
                            selected={selectedItems.has(item.link)}
                            onToggle={toggleSelect}
                            getDomain={getDomain}
                        />
                    ))}
                </div>
            ) : (
                <div className="welcome-section">
                    <p>Aucun fournisseur trouvé.</p>
                </div>
            )}
        </div>
    );
};

export default ResultsList;
