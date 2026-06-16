import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Dashboard from './Dashboard';
import MenuManager from './MenuManager';
import CategoryManager from './CategoryManager';
import ImageManager from './ImageManager';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'menu', label: 'Menu Items', icon: '🍽️' },
  { id: 'categories', label: 'Categories', icon: '📂' },
  { id: 'images', label: 'Gallery', icon: '📷' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'menu': return <MenuManager />;
      case 'categories': return <CategoryManager />;
      case 'images': return <ImageManager />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-brand">
          <h2>Mom's <span>Cooking</span></h2>
          <p>Admin Panel</p>
        </div>

        <nav className="admin-nav">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`admin-nav-link ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: '0.5rem' }}>
            Logged in as <strong style={{ color: 'var(--color-cream)' }}>{user?.username}</strong>
          </div>
          <button className="admin-logout" onClick={logout}>
            🚪 Sign Out
          </button>
          <a href="/" style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', display: 'block', marginTop: '0.5rem' }}>
            ← Back to Website
          </a>
        </div>
      </aside>

      <main className="admin-main">
        <button className="admin-mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
          ☰
        </button>
        {renderContent()}
      </main>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 40 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
