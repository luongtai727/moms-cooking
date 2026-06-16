import { useState, useEffect, useRef } from 'react';
import { menuItemsApi, categoriesApi, uploadApi, getImageUrl } from '../../utils/api';

export default function MenuManager() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    category_id: '', name: '', description: '', price: '', price_label: '',
    badge: '', is_featured: false, is_available: true, display_order: 0, image: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  const loadData = () => {
    Promise.all([
      menuItemsApi.getAll(),
      categoriesApi.getAll(),
    ]).then(([items, cats]) => {
      setItems(items);
      setCategories(cats);
    });
  };

  useEffect(() => { loadData(); }, []);

  const filtered = items.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCat || item.category_id === parseInt(filterCat);
    return matchSearch && matchCat;
  });

  const openCreate = () => {
    setEditItem(null);
    setForm({ category_id: categories[0]?.id || '', name: '', description: '', price: '', price_label: '', badge: '', is_featured: false, is_available: true, display_order: 0, image: '' });
    setImageFile(null);
    setImagePreview('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      category_id: item.category_id, name: item.name, description: item.description,
      price: item.price, price_label: item.price_label, badge: item.badge,
      is_featured: !!item.is_featured, is_available: !!item.is_available,
      display_order: item.display_order, image: item.image || ''
    });
    setImageFile(null);
    setImagePreview(item.image ? getImageUrl(item.image) : '');
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = form.image;
      if (imageFile) {
        const uploaded = await uploadApi.uploadImage(imageFile);
        imageUrl = uploaded.url;
      }

      const data = {
        ...form,
        price: parseFloat(form.price) || 0,
        price_label: form.price_label || `$${parseFloat(form.price || 0).toFixed(2)}`,
        image: imageUrl,
        category_id: parseInt(form.category_id),
      };

      if (editItem) {
        await menuItemsApi.update(editItem.id, data);
      } else {
        await menuItemsApi.create(data);
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await menuItemsApi.delete(id);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Menu Items</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Item</button>
      </div>

      <div className="admin-table-container">
        <div className="admin-table-header">
          <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              className="admin-search"
              placeholder="Search items..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
              value={filterCat}
              onChange={e => setFilterCat(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{filtered.length} items</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Badge</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td>
                    {item.image ? (
                      <img className="admin-table-image" src={getImageUrl(item.image)} alt={item.name} />
                    ) : (
                      <div className="admin-table-image" style={{ background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🍽️</div>
                    )}
                  </td>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.category_name}</td>
                  <td>{item.price_label}</td>
                  <td>{item.badge && <span className="badge badge-red">{item.badge}</span>}</td>
                  <td>
                    <span style={{ 
                      display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
                      background: item.is_available ? '#22C55E' : '#EF4444', marginRight: 6 
                    }}></span>
                    {item.is_available ? 'Available' : 'Unavailable'}
                  </td>
                  <td>
                    <div className="admin-table-actions">
                      <button className="admin-btn-edit" onClick={() => openEdit(item)} title="Edit">✏️</button>
                      <button className="admin-btn-delete" onClick={() => handleDelete(item.id)} title="Delete">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editItem ? 'Edit Item' : 'Add New Item'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Category *</label>
                  <select className="form-select" value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})} required>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label>Name *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="Item name" />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Item description" />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Price</label>
                    <input className="form-input" type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="0.00" />
                  </div>
                  <div className="form-group">
                    <label>Price Label</label>
                    <input className="form-input" value={form.price_label} onChange={e => setForm({...form, price_label: e.target.value})} placeholder="$0.00" />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Badge</label>
                    <input className="form-input" value={form.badge} onChange={e => setForm({...form, badge: e.target.value})} placeholder="e.g. BEST SELLER" />
                  </div>
                  <div className="form-group">
                    <label>Display Order</label>
                    <input className="form-input" type="number" value={form.display_order} onChange={e => setForm({...form, display_order: parseInt(e.target.value) || 0})} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-checkbox">
                    <input type="checkbox" id="featured" checked={form.is_featured} onChange={e => setForm({...form, is_featured: e.target.checked})} />
                    <label htmlFor="featured">Featured</label>
                  </div>
                  <div className="form-checkbox">
                    <input type="checkbox" id="available" checked={form.is_available} onChange={e => setForm({...form, is_available: e.target.checked})} />
                    <label htmlFor="available">Available</label>
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                  <label>Image</label>
                  <input type="file" ref={fileRef} accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                  <div className="upload-zone" onClick={() => fileRef.current?.click()}>
                    <div className="upload-zone-icon">📷</div>
                    <p>Click to upload image</p>
                  </div>
                  {imagePreview && (
                    <div className="upload-preview">
                      <img src={imagePreview} alt="Preview" />
                      <button className="upload-preview-remove" type="button" onClick={() => {
                        setImageFile(null);
                        setImagePreview('');
                        setForm({...form, image: ''});
                      }}>✕</button>
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn" style={{ color: 'var(--text-secondary)' }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : (editItem ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
