import { useState } from 'react';
import { suppliers } from './data/suppliers';

function App() {
  const [products, setProducts] = useState('');
  const [selectedSuppliers, setSelectedSuppliers] = useState([]);
  const [step, setStep] = useState(1); // 1: Enter products, 2: Select suppliers

  const toggleSupplier = (supplierId) => {
    setSelectedSuppliers(prev =>
      prev.includes(supplierId)
        ? prev.filter(id => id !== supplierId)
        : [...prev, supplierId]
    );
  };

  const selectAll = () => {
    if (selectedSuppliers.length === suppliers.length) {
      setSelectedSuppliers([]);
    } else {
      setSelectedSuppliers(suppliers.map(s => s.id));
    }
  };

  const sendWhatsApp = (supplier) => {
    const message = encodeURIComponent(
      `Bonjour ${supplier.name},\n\n` +
      `Je souhaite demander un devis pour les produits suivants :\n\n` +
      `${products}\n\n` +
      `Merci de me communiquer vos prix et disponibilités.\n\n` +
      `Cordialement.`
    );
    window.open(`https://wa.me/${supplier.whatsapp}?text=${message}`, '_blank');
  };

  const sendEmail = (supplier) => {
    const subject = encodeURIComponent(`Demande de devis`);
    const body = encodeURIComponent(
      `Bonjour ${supplier.name},\n\n` +
      `Je souhaite demander un devis pour les produits suivants :\n\n` +
      `${products}\n\n` +
      `Merci de me communiquer vos prix et disponibilités.\n\n` +
      `Cordialement.`
    );
    window.location.href = `mailto:${supplier.email}?subject=${subject}&body=${body}`;
  };

  const sendToAll = (method) => {
    const suppliersToContact = suppliers.filter(s => selectedSuppliers.includes(s.id));
    suppliersToContact.forEach((supplier, index) => {
      setTimeout(() => {
        if (method === 'whatsapp') {
          sendWhatsApp(supplier);
        } else {
          sendEmail(supplier);
        }
      }, index * 500);
    });
  };

  return (
    <div className="container">
      <header className="animate-fade">
        <h1 className="logo-text">Morocco Market Hub</h1>
        <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>
          Demandez des devis aux fournisseurs marocains en quelques clics
        </p>
      </header>

      <main>
        {/* Step 1: Enter Products */}
        {step === 1 && (
          <div className="step-container animate-fade">
            <h2 className="step-title">
              <span className="step-number">1</span>
              Entrez les produits que vous recherchez
            </h2>
            <textarea
              className="product-input"
              placeholder="Exemple:&#10;- 10x Adaptateur USB-C&#10;- 5x Cable HDMI 2m&#10;- 2x Chargeur iPhone 20W"
              value={products}
              onChange={(e) => setProducts(e.target.value)}
              rows={6}
            />
            <button
              className="btn btn-primary btn-large"
              onClick={() => setStep(2)}
              disabled={!products.trim()}
            >
              Continuer →
            </button>
          </div>
        )}

        {/* Step 2: Select Suppliers & Send */}
        {step === 2 && (
          <div className="step-container animate-fade">
            <button className="btn-back" onClick={() => setStep(1)}>
              ← Modifier les produits
            </button>

            <div className="products-summary">
              <h3>Produits demandés :</h3>
              <pre>{products}</pre>
            </div>

            <h2 className="step-title">
              <span className="step-number">2</span>
              Sélectionnez les fournisseurs
            </h2>

            <button className="btn btn-secondary" onClick={selectAll}>
              {selectedSuppliers.length === suppliers.length ? 'Désélectionner tout' : 'Sélectionner tout'}
            </button>

            <div className="supplier-list">
              {suppliers.map(supplier => (
                <div
                  key={supplier.id}
                  className={`supplier-item ${selectedSuppliers.includes(supplier.id) ? 'selected' : ''}`}
                  onClick={() => toggleSupplier(supplier.id)}
                >
                  <div className="supplier-checkbox">
                    {selectedSuppliers.includes(supplier.id) && '✓'}
                  </div>
                  <img src={supplier.logo} alt={supplier.name} className="supplier-item-logo" />
                  <div className="supplier-item-info">
                    <h4>{supplier.name}</h4>
                    <p>{supplier.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {selectedSuppliers.length > 0 && (
              <div className="send-section animate-fade">
                <h3>Envoyer la demande de devis à {selectedSuppliers.length} fournisseur(s)</h3>
                <div className="send-buttons">
                  <button className="btn btn-whatsapp btn-large" onClick={() => sendToAll('whatsapp')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.18-2.587-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.52-2.961-2.634-.087-.114-.708-.941-.708-1.792s.448-1.27.607-1.446c.159-.176.347-.22.462-.22s.231.004.332.009c.107.004.252-.041.396.3.145.341.497 1.213.542 1.303.044.089.073.193.014.305-.058.113-.087.185-.174.284l-.261.306c-.087.089-.178.185-.078.356.101.171.445.733.953 1.185.656.581 1.208.761 1.381.846.171.085.271.07.371-.044s.434-.506.551-.681c.115-.175.231-.145.39-.085s1.012.478 1.185.564c.173.085.289.129.332.196.044.067.044.385-.098.791z" />
                    </svg>
                    Envoyer via WhatsApp
                  </button>
                  <button className="btn btn-email btn-large" onClick={() => sendToAll('email')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                      <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                    Envoyer via Email
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-dim)', borderTop: '1px solid var(--card-border)', marginTop: '4rem' }}>
        <p>&copy; 2025 Morocco Market Hub - Demandes de devis simplifiées</p>
      </footer>
    </div>
  );
}

export default App;
