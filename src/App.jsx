import { useState } from 'react';
import { suppliers } from './data/suppliers';

function App() {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    // No action needed, the search term is already set
  };

  const openSupplierSearch = (supplier) => {
    if (!searchTerm.trim()) return;
    const query = encodeURIComponent(searchTerm);
    window.open(supplier.searchUrl.replace('{query}', query), '_blank');
  };

  const handleWhatsApp = (supplier) => {
    if (!searchTerm.trim()) return;
    const message = encodeURIComponent(`Bonjour ${supplier.name}, je cherche "${searchTerm}". Avez-vous ce produit en stock ?`);
    window.open(`https://wa.me/${supplier.whatsapp}?text=${message}`, '_blank');
  };

  const handleEmail = (supplier) => {
    if (!searchTerm.trim()) return;
    const subject = encodeURIComponent(`Recherche de produit: ${searchTerm}`);
    const body = encodeURIComponent(`Bonjour ${supplier.name},\n\nJe suis à la recherche du produit suivant :\n\n"${searchTerm}"\n\nPourriez-vous me confirmer sa disponibilité et son prix ?\n\nMerci d'avance.\n\nCordialement.`);
    window.location.href = `mailto:${supplier.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="container">
      <header className="animate-fade">
        <h1 className="logo-text">Morocco Market Hub</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: '1.2rem' }}>
          Recherchez vos produits chez les meilleurs fournisseurs marocains
        </p>

        <form onSubmit={handleSearch} className="search-container">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Entrez le nom du produit à rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>

        {searchTerm.trim() && (
          <p style={{ color: 'var(--accent)', marginTop: '1rem', fontSize: '1rem' }}>
            🔍 Recherche: <strong>"{searchTerm}"</strong>
          </p>
        )}
      </header>

      <main>
        {searchTerm.trim() ? (
          <>
            <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--text-main)' }}>
              Choisissez un fournisseur pour rechercher "{searchTerm}"
            </h2>
            <div className="supplier-grid">
              {suppliers.map(supplier => (
                <div key={supplier.id} className="supplier-card animate-fade">
                  <img src={supplier.logo} alt={supplier.name} className="supplier-card-logo" />
                  <h3 className="supplier-card-name">{supplier.name}</h3>
                  <p className="supplier-card-desc">{supplier.description}</p>

                  <button
                    className="btn btn-search"
                    onClick={() => openSupplierSearch(supplier)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    Rechercher sur {supplier.name}
                  </button>

                  <div className="actions">
                    <button
                      className="btn btn-whatsapp"
                      onClick={() => handleWhatsApp(supplier)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.18-2.587-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.52-2.961-2.634-.087-.114-.708-.941-.708-1.792s.448-1.27.607-1.446c.159-.176.347-.22.462-.22s.231.004.332.009c.107.004.252-.041.396.3.145.341.497 1.213.542 1.303.044.089.073.193.014.305-.058.113-.087.185-.174.284l-.261.306c-.087.089-.178.185-.078.356.101.171.445.733.953 1.185.656.581 1.208.761 1.381.846.171.085.271.07.371-.044s.434-.506.551-.681c.115-.175.231-.145.39-.085s1.012.478 1.185.564c.173.085.289.129.332.196.044.067.044.385-.098.791z" />
                      </svg>
                      WhatsApp
                    </button>
                    <button
                      className="btn btn-email"
                      onClick={() => handleEmail(supplier)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                        <polyline points="22,6 12,13 2,6"></polyline>
                      </svg>
                      Email
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="welcome-section animate-fade">
            <div className="welcome-icon">🛒</div>
            <h2>Bienvenue sur Morocco Market Hub</h2>
            <p>Entrez le nom d'un produit dans la barre de recherche pour le trouver chez les meilleurs fournisseurs marocains.</p>
            <div className="features">
              <div className="feature">
                <span className="feature-icon">🔍</span>
                <span>Recherche directe sur les sites</span>
              </div>
              <div className="feature">
                <span className="feature-icon">💬</span>
                <span>Contact WhatsApp instantané</span>
              </div>
              <div className="feature">
                <span className="feature-icon">📧</span>
                <span>Email pré-rempli</span>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-dim)', borderTop: '1px solid var(--card-border)', marginTop: '4rem' }}>
        <p>&copy; 2025 Morocco Market Hub - Votre assistant d'achat marocain</p>
      </footer>
    </div>
  );
}

export default App;
