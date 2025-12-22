import { useState, useMemo } from 'react';
import { suppliers } from './data/suppliers';
import { products } from './data/products';

function App() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    return products.filter(product => {
      const supplier = suppliers.find(s => s.id === product.supplierId);
      return (
        product.name.toLowerCase().includes(searchLower) ||
        product.category.toLowerCase().includes(searchLower) ||
        product.price.toLowerCase().includes(searchLower) ||
        (supplier && supplier.name.toLowerCase().includes(searchLower))
      );
    });
  }, [searchTerm]);

  const groupedProducts = useMemo(() => {
    const groups = {};
    filteredProducts.forEach(product => {
      if (!groups[product.supplierId]) {
        groups[product.supplierId] = [];
      }
      groups[product.supplierId].push(product);
    });
    return groups;
  }, [filteredProducts]);

  const handleWhatsApp = (product, supplier) => {
    const message = encodeURIComponent(`Bonjour ${supplier.name}, je suis intéressé par le produit "${product.name}" au prix de ${product.price}. Est-il disponible ?`);
    window.open(`https://wa.me/${supplier.whatsapp}?text=${message}`, '_blank');
  };

  const handleEmail = (product, supplier) => {
    const subject = encodeURIComponent(`Demande d'information: ${product.name}`);
    const body = encodeURIComponent(`Bonjour ${supplier.name},\n\nJe souhaiterais avoir plus d'informations concernant le produit suivant :\n\nProduit : ${product.name}\nPrix : ${product.price}\n\nMerci de me confirmer la disponibilité.\n\nCordialement.`);
    window.location.href = `mailto:${supplier.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="container">
      <header className="animate-fade">
        <h1 className="logo-text">Morocco Market Hub</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: '1.2rem' }}>Trouvez vos produits chez les meilleurs fournisseurs marocains</p>

        <div className="search-container">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Rechercher un produit, une marque ou une catégorie..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <main>
        {Object.keys(groupedProducts).length > 0 ? (
          Object.keys(groupedProducts).map(supplierId => {
            const supplier = suppliers.find(s => s.id === supplierId);
            const supplierProducts = groupedProducts[supplierId];

            return (
              <section key={supplierId} className="supplier-section animate-fade">
                <div className="supplier-header">
                  <img src={supplier.logo} alt={supplier.name} className="supplier-logo" />
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{supplier.name}</h2>
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{supplier.description}</p>
                  </div>
                </div>

                <div className="product-grid">
                  {supplierProducts.map(product => (
                    <div key={product.id} className="product-card">
                      <div className="product-image-container">
                        <img src={product.image} alt={product.name} className="product-image" />
                      </div>
                      <div className="product-category">{product.category}</div>
                      <h3 className="product-name">{product.name}</h3>
                      <div className="product-price">{product.price}</div>

                      <div className="actions">
                        <button
                          className="btn btn-whatsapp"
                          onClick={() => handleWhatsApp(product, supplier)}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.18-2.587-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.52-2.961-2.634-.087-.114-.708-.941-.708-1.792s.448-1.27.607-1.446c.159-.176.347-.22.462-.22s.231.004.332.009c.107.004.252-.041.396.3.145.341.497 1.213.542 1.303.044.089.073.193.014.305-.058.113-.087.185-.174.284l-.261.306c-.087.089-.178.185-.078.356.101.171.445.733.953 1.185.656.581 1.208.761 1.381.846.171.085.271.07.371-.044s.434-.506.551-.681c.115-.175.231-.145.39-.085s1.012.478 1.185.564c.173.085.289.129.332.196.044.067.044.385-.098.791z" />
                          </svg>
                          WhatsApp
                        </button>
                        <button
                          className="btn btn-email"
                          onClick={() => handleEmail(product, supplier)}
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
              </section>
            );
          })
        ) : (
          <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-dim)' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Aucun produit trouvé</h2>
            <p>Essayez une autre recherche comme "TV", "Phone" ou "Samsung".</p>
          </div>
        )
        }
      </main >

      <footer style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-dim)', borderTop: '1px solid var(--card-border)', marginTop: '4rem' }}>
        <p>&copy; 2025 Morocco Market Hub - Premium Moroccan Product Hub</p>
      </footer>
    </div >
  );
}

export default App;
