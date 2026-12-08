import { useState, useEffect } from 'react';
import { categoriesApi, menuItemsApi } from '../../utils/api';

export default function Dashboard() {
  const [stats, setStats] = useState({ categories: 0, items: 0, featured: 0, unavailable: 0, gallery: 0 });

  useEffect(() => {
    Promise.all([
      categoriesApi.getAll(),
      menuItemsApi.getAll(),
    ]).then(([cats, items]) => {
      setStats({
        categories: cats.length,
        items: items.length,
        featured: items.filter(i => i.is_featured).length,
        unavailable: items.filter(i => !i.is_available).length,
      });
    }).catch(console.error);
  }, []);

  return (
    <div>
      <div className="admin-header">
        <h1>Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon">📂</div>
          <div className="stat-card-value">{stats.categories}</div>
          <div className="stat-card-label">Categories</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">🍽️</div>
          <div className="stat-card-value">{stats.items}</div>
          <div className="stat-card-label">Menu Items</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">⭐</div>
          <div className="stat-card-value">{stats.featured}</div>
          <div className="stat-card-label">Featured Items</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">🌐</div>
          <div className="stat-card-value">{stats.unavailable}</div>
          <div className="stat-card-label">Unavailable Items</div>
        </div>
      </div>

      <div className="admin-table-container">
        <div className="admin-table-header">
          <h3>Quick Actions</h3>
        </div>
        <div style={{ padding: 'var(--space-5)' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
            Welcome to Yamy Seafood &amp; Grill Admin Panel! Use the sidebar to manage your menu items, categories, and gallery images.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <a href="/" target="_blank" className="btn btn-primary">🌐 View Website</a>
          </div>
        </div>
      </div>
    </div>
  );
}
