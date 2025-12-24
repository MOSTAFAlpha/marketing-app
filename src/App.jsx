import { useState, useEffect } from 'react';
import SettingsModal from './components/SettingsModal';
import SearchHeader from './components/SearchHeader';
import ResultsList from './components/ResultsList';
import SavedLeads from './components/SavedLeads';
import ActionFloatingBar from './components/ActionFloatingBar';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notif, setNotif] = useState(null);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'saved'

  // Contacts state: mapping URL -> extraction info
  const [contacts, setContacts] = useState({});

  // Settings management
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('hub_settings');
    return saved ? JSON.parse(saved) : {
      companyName: 'SOLO ELECTRONIQUE',
      contactName: 'Mostafa Lafrindi',
      phone: '0663744564',
      email: 'mostafa.lafrindi@gmail.com',
      messageTemplate: "Bonjour, je suis {name} de la société {company}, je souhaite connaître les prix de ces produits : {products}. Pouvez-vous m'envoyer le devis ?"
    };
  });

  // Saved Leads Management
  const [savedLeads, setSavedLeads] = useState(() => {
    const saved = localStorage.getItem('hub_saved_leads');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('hub_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('hub_saved_leads', JSON.stringify(savedLeads));
  }, [savedLeads]);

  const showNotification = (msg, type = 'success') => {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 4000);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError('');
    setResults(null);
    setSelectedItems(new Set());
    // Don't clear contacts to allow caching if user searches same thing? 
    // Actually better to clear for fresh context or keep cache. Let's keep cache but maybe clear if it gets too big.
    // For now simple: keep.

    try {
      const query = searchTerm.toLowerCase().includes('maroc') ? searchTerm : `${searchTerm} maroc`;
      const response = await fetch(`http://localhost:3001/api/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Erreur serveur');
      const data = await response.json();
      setResults(data);
      setActiveTab('search');
    } catch (err) {
      setError('Erreur de connexion au serveur backend (3001).');
    } finally {
      setLoading(false);
    }
  };

  const extractInfo = async (url) => {
    if (contacts[url]) return;

    setContacts(prev => ({ ...prev, [url]: { loading: true, emails: [], phones: [] } }));

    try {
      const response = await fetch(`http://localhost:3001/api/extract?url=${encodeURIComponent(url)}&q=${encodeURIComponent(searchTerm)}`);
      const data = await response.json();
      setContacts(prev => ({
        ...prev,
        [url]: { ...data, loading: false }
      }));
    } catch (err) {
      setContacts(prev => ({
        ...prev,
        [url]: { emails: [], phones: [], loading: false, error: true }
      }));
    }
  };

  const toggleSelect = (item) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(item.link)) {
      newSelected.delete(item.link);
    } else {
      newSelected.add(item.link);
      extractInfo(item.link);
    }
    setSelectedItems(newSelected);
  };

  const getDomain = (url) => {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return '';
    }
  };

  const handleExportCSV = (leads) => {
    if (!leads || leads.length === 0) return;

    const headers = ['Title', 'Website', 'Phones', 'Emails', 'Price', 'Relevance'];
    const csvContent = [
      headers.join(','),
      ...leads.map(lead => {
        // Escape quotes in strings
        const escape = (text) => (text || '').toString().replace(/"/g, '""');

        const title = `"${escape(lead.product?.title || lead.title)}"`;
        const link = `"${escape(lead.link)}"`;
        const phones = `"${escape((lead.phones || []).join('; '))}"`;
        const emails = `"${escape((lead.emails || []).join('; '))}"`;
        const price = `"${escape(lead.product?.price)}"`;
        const relevance = `"${lead.relevance || 0}"`;

        return `${title},${link},${phones},${emails},${price},${relevance}`;
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('Export CSV téléchargé !');
  };

  const handleBulkAction = async (type, data = null) => {
    // Determine the source of data: either selectedItems from search, or passed data (from Saved Leads)
    let targets = [];

    if (activeTab === 'search') {
      if (type === 'save') {
        const leadsToSave = results.items
          .filter(item => selectedItems.has(item.link))
          .map(item => {
            const info = contacts[item.link] || {};
            return { ...item, ...info, savedAt: new Date().toISOString() };
          });

        const newSaved = [...savedLeads];
        let count = 0;
        leadsToSave.forEach(lead => {
          if (!newSaved.some(s => s.link === lead.link)) {
            newSaved.push(lead);
            count++;
          }
        });
        setSavedLeads(newSaved);
        showNotification(`${count} Leads sauvegardés !`);
        setSelectedItems(new Set());
        return;
      }

      targets = results.items.filter(item => selectedItems.has(item.link)).map(item => {
        return { ...item, ...contacts[item.link] };
      });
    } else {
      // Saved Leads Action
      if (type === 'export_all') {
        handleExportCSV(savedLeads);
        return;
      }
      if (type === 'export') {
        // Export specific passed leads
        handleExportCSV(savedLeads.filter(l => data.includes(l.link)));
        return;
      }
    }


    const tasks = new Map();
    targets.forEach(info => {
      let key;
      if (type === 'whatsapp') {
        key = info.phones?.[0] || settings.phone;
      } else {
        key = info.emails?.[0] || settings.email;
      }

      if (!tasks.has(key)) {
        tasks.set(key, { products: [] });
      }
      const displayTitle = info.product?.title || info.title;
      tasks.get(key).products.push(displayTitle);
    });

    for (const [key, data] of tasks.entries()) {
      const productsText = data.products.join(', ');

      if (type === 'whatsapp') {
        const msg = settings.messageTemplate
          .replace('{name}', settings.contactName)
          .replace('{company}', settings.companyName)
          .replace('{products}', productsText);
        const formattedPhone = key.toString().replace(/\D/g, '').replace(/^0/, '212'); // Minimal formatting
        const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank');
      } else if (type === 'email') {
        const subject = `Demande de devis - ${settings.companyName}`;
        const text = settings.messageTemplate
          .replace('{name}', settings.contactName)
          .replace('{company}', settings.companyName)
          .replace('{products}', productsText) + `\n\nCordialement,\n${settings.contactName}\n${settings.phone}`;

        try {
          const response = await fetch('http://localhost:3001/api/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ to: key, subject, text })
          });
          if (response.ok) showNotification(`📧 Email envoyé !`);
        } catch (err) {
          showNotification(`❌ Erreur d'envoi`, 'error');
        }
      }
    }
  };

  return (
    <div className="container">
      <SettingsModal
        show={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        setSettings={setSettings}
      />

      {notif && (
        <div className="api-warning animate-slide-up" style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 1000, margin: 0,
          background: notif.type === 'error' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(16, 185, 129, 0.9)',
          color: 'white', border: 'none', boxShadow: 'var(--shadow-lg)', padding: '1rem 2rem', borderRadius: '1rem'
        }}>
          {notif.msg}
        </div>
      )}

      <SearchHeader
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        handleSearch={handleSearch}
        loading={loading}
        onOpenSettings={() => setShowSettings(true)}
      />

      {/* Tabs */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '2rem' }}>
        <button
          className={`btn-action ${activeTab === 'search' ? 'active' : ''}`}
          onClick={() => setActiveTab('search')}
          style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}
        >
          🔍 Recherche Market
        </button>
        <button
          className={`btn-action ${activeTab === 'saved' ? 'active' : ''}`}
          onClick={() => setActiveTab('saved')}
          style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}
        >
          📂 Mes Leads ({savedLeads.length})
        </button>
      </div>

      <main>
        {error && (
          <div className="api-warning animate-slide-up">
            <p>⚠️ {error}</p>
          </div>
        )}

        {loading && (
          <div className="loading animate-slide-up">
            <div className="shimmer"></div>
            <p style={{ color: 'var(--text-dim)' }}>Scan du marché en cours...</p>
          </div>
        )}

        {activeTab === 'search' && !loading && (
          <>
            {!results ? (
              !error && (
                <div className="welcome-section animate-slide-up">
                  <span className="welcome-icon">🎯</span>
                  <h2>Comparez & Prospectez en masse</h2>
                  <p>Sélectionnez vos fournisseurs pour extraire leurs contacts automatiquement.</p>
                </div>
              )
            ) : (
              <ResultsList
                results={results}
                contacts={contacts}
                selectedItems={selectedItems}
                toggleSelect={toggleSelect}
                getDomain={getDomain}
              />
            )}
          </>
        )}

        {activeTab === 'saved' && (
          <SavedLeads
            savedLeads={savedLeads}
            setSavedLeads={setSavedLeads}
            onAction={handleBulkAction}
          />
        )}
      </main>

      {activeTab === 'search' && (
        <ActionFloatingBar
          selectedCount={selectedItems.size}
          onAction={handleBulkAction}
        />
      )}

      <footer style={{ marginTop: '4rem', opacity: 0.5, textAlign: 'center', padding: '2rem' }}>
        <p>&copy; 2025 Morocco Market Hub • SOLO ELECTRONIQUE Strategy</p>
      </footer>
    </div>
  );
}

export default App;
