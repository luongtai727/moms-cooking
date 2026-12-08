import { useState, useEffect } from 'react';
import { categoriesApi } from '../../utils/api';

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', icon: '', display_order: 0 });
  const [saving, setSaving] = useState(false);

  const load = () => categoriesApi.getAll().then(setCategories).catch(console.error);
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditCat(null);
    setForm({ name: '', slug: '', icon: '', display_order: categories.length + 1 });
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditCat(cat);
    setForm({ name: cat.name, slug: cat.slug, icon: cat.icon, display_order: cat.display_order });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      if (editCat) {
        await categoriesApi.update(editCat.id, { ...form, slug });
      } else {
        await categoriesApi.create({ ...form, slug });
      }
      setShowModal(false);
      load();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category and all its items?')) return;
    try {
      await categoriesApi.delete(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Categories</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Category</button>
      </div>

      <div className="admin-table-container">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Icon</th>
                <th>Name</th>
                <th>Slug</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat.id}>
                  <td data-label="Icon" style={{ fontSize: '1.5rem' }}>{cat.icon}</td>
                  <td data-label="Name"><strong>{cat.name}</strong></td>
                  <td data-label="Slug" style={{ color: 'var(--text-secondary)' }}>{cat.slug}</td>
                  <td data-label="Order">{cat.display_order}</td>
                  <td data-label="Actions">
                    <div className="admin-table-actions">
                      <button className="admin-btn-edit" onClick={() => openEdit(cat)}>✏️</button>
                      <button className="admin-btn-delete" onClick={() => handleDelete(cat.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editCat ? 'Edit Category' : 'Add Category'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Icon (emoji)</label>
                  <input className="form-input" value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} placeholder="🍽️" />
                </div>
                <div className="form-group">
                  <label>Name *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Slug</label>
                  <input className="form-input" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} placeholder="auto-generated" />
                </div>
                <div className="form-group">
                  <label>Display Order</label>
                  <input className="form-input" type="number" value={form.display_order} onChange={e => setForm({...form, display_order: parseInt(e.target.value) || 0})} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" style={{ color: 'var(--text-secondary)' }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : (editCat ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
