import { useState, useEffect, useRef } from 'react';
import { menuItemsApi, categoriesApi, uploadApi, getImageUrl } from '../../utils/api';

export default function MenuManager() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    category_id: '',
    name: '',
    description: '',
    price: '',
    price_label: '',
    badge: '',
    is_featured: false,
    is_available: true,
    display_order: 0,
    image: '',
    extras: [],
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const fileRef = useRef();

  const loadData = () => {
    Promise.all([
      menuItemsApi.getAll(),
      categoriesApi.getAll(),
      uploadApi.getGallery(),
    ])
      .then(([loadedItems, loadedCats, loadedGallery]) => {
        setItems(loadedItems);
        setCategories(loadedCats);
        setGalleryImages(loadedGallery || []);
      })
      .catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = items.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCat || item.category_id === parseInt(filterCat, 10);
    const matchStatus =
      !filterStatus ||
      (filterStatus === 'available' && !!item.is_available) ||
      (filterStatus === 'unavailable' && !item.is_available);
    return matchSearch && matchCat && matchStatus;
  });

  const openCreate = () => {
    setEditItem(null);
    setShowGalleryPicker(false);
    setForm({
      category_id: categories[0]?.id || '',
      name: '',
      description: '',
      price: '',
      price_label: '',
      badge: '',
      is_featured: false,
      is_available: true,
      display_order: items.length + 1,
      image: '',
      extras: [],
    });
    setImageFile(null);
    setImagePreview('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setShowGalleryPicker(false);
    setForm({
      category_id: item.category_id,
      name: item.name,
      description: item.description || '',
      price: item.price !== null && item.price !== undefined ? item.price : '',
      price_label: item.price_label || '',
      badge: item.badge || '',
      is_featured: !!item.is_featured,
      is_available: !!item.is_available,
      display_order: item.display_order || 0,
      image: item.image || '',
      extras: Array.isArray(item.extras) ? item.extras.map((e) => ({ label: e.label || '', price: e.price || '' })) : [],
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
      setShowGalleryPicker(false);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview('');
    setForm((prev) => ({ ...prev, image: '' }));
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSelectGalleryImage = (filename) => {
    const url = `/uploads/${filename}`;
    setImageFile(null);
    setImagePreview(getImageUrl(url));
    setForm((prev) => ({ ...prev, image: url }));
    setShowGalleryPicker(false);
  };

  const handleAddExtra = () => {
    setForm((prev) => ({
      ...prev,
      extras: [...prev.extras, { label: '', price: '' }],
    }));
  };

  const handleExtraChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      extras: prev.extras.map((ex, i) => (i === index ? { ...ex, [field]: value } : ex)),
    }));
  };

  const handleRemoveExtra = (index) => {
    setForm((prev) => ({
      ...prev,
      extras: prev.extras.filter((_, i) => i !== index),
    }));
  };

  const handleToggleAvailability = async (item) => {
    setTogglingId(item.id);
    try {
      await menuItemsApi.update(item.id, { is_available: !item.is_available });
      loadData();
    } catch (err) {
      alert(err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const cleanupUnusedUpload = async (oldUrl, currentItemId) => {
    if (!oldUrl || !oldUrl.startsWith('/uploads/')) return;
    const filename = oldUrl.replace('/uploads/', '');
    const inGallery = galleryImages.some((g) => g.filename === filename);
    const usedByOtherItem = items.some((it) => it.id !== currentItemId && it.image === oldUrl);
    if (!inGallery && !usedByOtherItem) {
      try {
        await uploadApi.deleteImage(filename);
      } catch (err) {
        console.warn('Could not remove old dish upload:', err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = form.image;
      const previousImageUrl = editItem?.image || '';

      if (imageFile) {
        const uploaded = await uploadApi.uploadImage(imageFile);
        imageUrl = uploaded.url;
      }

      const cleanedExtras = (form.extras || [])
        .map((ex) => ({
          label: String(ex.label || '').trim(),
          ...(String(ex.price || '').trim() ? { price: String(ex.price).trim() } : {}),
        }))
        .filter((ex) => ex.label);

      const numericPrice = form.price === '' || form.price === null ? 0 : parseFloat(form.price) || 0;

      const data = {
        ...form,
        price: numericPrice,
        price_label: form.price_label.trim() || (numericPrice > 0 ? `$${numericPrice.toFixed(2)}` : ''),
        image: imageUrl,
        category_id: parseInt(form.category_id, 10),
        extras: cleanedExtras,
      };

      if (editItem) {
        await menuItemsApi.update(editItem.id, data);
        if (previousImageUrl && previousImageUrl !== imageUrl) {
          await cleanupUnusedUpload(previousImageUrl, editItem.id);
        }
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

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.name}" from the menu?`)) return;
    try {
      await menuItemsApi.delete(item.id);
      if (item.image) {
        await cleanupUnusedUpload(item.image, item.id);
      }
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
          <div className="admin-filter-bar">
            <input
              className="admin-search"
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-select admin-filter-select"
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
            <select
              className="form-select admin-filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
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
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td data-label="Image">
                    {item.image ? (
                      <img className="admin-table-image" src={getImageUrl(item.image)} alt={item.name} />
                    ) : (
                      <div
                        className="admin-table-image"
                        title="Default placeholder icon"
                        style={{
                          background: 'var(--bg-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.5rem',
                        }}
                      >
                        🍽️
                      </div>
                    )}
                  </td>
                  <td data-label="Name">
                    <div>
                      <strong>{item.name}</strong>
                      {Array.isArray(item.extras) && item.extras.length > 0 && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {item.extras.length} option{item.extras.length > 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  </td>
                  <td data-label="Category">{item.category_name}</td>
                  <td data-label="Price">{item.price_label || (item.price ? `$${Number(item.price).toFixed(2)}` : 'Ask Server')}</td>
                  <td data-label="Badge">{item.badge ? <span className="badge badge-red">{item.badge}</span> : '—'}</td>
                  <td data-label="Status">
                    <button
                      type="button"
                      className={`status-toggle-btn ${item.is_available ? 'is-available' : 'is-unavailable'}`}
                      onClick={() => handleToggleAvailability(item)}
                      disabled={togglingId === item.id}
                      title="Click to toggle Available / Unavailable"
                    >
                      <span className="status-dot" />
                      {togglingId === item.id
                        ? 'Updating...'
                        : item.is_available
                          ? 'Available'
                          : 'Unavailable'}
                    </button>
                  </td>
                  <td data-label="Actions">
                    <div className="admin-table-actions">
                      <button className="admin-btn-edit" onClick={() => openEdit(item)} title="Edit item & image">
                        ✏️
                      </button>
                      <button className="admin-btn-delete" onClick={() => handleDelete(item)} title="Delete item">
                        🗑️
                      </button>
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
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editItem ? 'Edit Menu Item' : 'Add New Menu Item'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    className="form-select"
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Name *</label>
                  <input
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    placeholder="Item name"
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    className="form-textarea"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Item description or ingredients"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input
                      className="form-input"
                      type="number"
                      step="0.01"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="form-group">
                    <label>Price Label</label>
                    <input
                      className="form-input"
                      value={form.price_label}
                      onChange={(e) => setForm({ ...form, price_label: e.target.value })}
                      placeholder="$0.00 or From $8.99"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Badge</label>
                    <input
                      className="form-input"
                      value={form.badge}
                      onChange={(e) => setForm({ ...form, badge: e.target.value })}
                      placeholder="e.g. BEST SELLER, BEST VALUE"
                    />
                  </div>
                  <div className="form-group">
                    <label>Display Order</label>
                    <input
                      className="form-input"
                      type="number"
                      value={form.display_order}
                      onChange={(e) => setForm({ ...form, display_order: parseInt(e.target.value, 10) || 0 })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-checkbox">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={form.is_featured}
                      onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    />
                    <label htmlFor="featured">Featured</label>
                  </div>
                  <div className="form-checkbox">
                    <input
                      type="checkbox"
                      id="available"
                      checked={form.is_available}
                      onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                    />
                    <label htmlFor="available">Available (Show as in stock)</label>
                  </div>
                </div>

                {/* Options / Extras editor */}
                <div className="form-group" style={{ marginTop: 'var(--space-5)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                    <label style={{ marginBottom: 0 }}>Size / Combo / Add-On Options</label>
                    <button type="button" className="admin-btn-secondary" onClick={handleAddExtra}>
                      + Add Option
                    </button>
                  </div>

                  {form.extras.length === 0 ? (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      No extra options. Click &quot;+ Add Option&quot; for Combo prices, sizes, or sauces.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                      {form.extras.map((ex, idx) => (
                        <div key={idx} className="extra-option-row">
                          <input
                            className="form-input"
                            placeholder="Label (e.g. Combo, 10 pcs)"
                            value={ex.label}
                            onChange={(e) => handleExtraChange(idx, 'label', e.target.value)}
                          />
                          <input
                            className="form-input"
                            placeholder="Price (e.g. $14.99 or +$4.99)"
                            value={ex.price}
                            onChange={(e) => handleExtraChange(idx, 'price', e.target.value)}
                          />
                          <button
                            type="button"
                            className="admin-btn-delete"
                            onClick={() => handleRemoveExtra(idx)}
                            title="Remove option"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Dish Image Add / Edit / Remove */}
                <div className="form-group" style={{ marginTop: 'var(--space-5)' }}>
                  <label>Dish Image (leave empty to keep default icon)</label>
                  <input
                    type="file"
                    ref={fileRef}
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />

                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => fileRef.current?.click()}
                    >
                      📷 {imagePreview ? 'Change / Upload New Image' : 'Upload Image'}
                    </button>
                    {galleryImages.length > 0 && (
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        onClick={() => setShowGalleryPicker((prev) => !prev)}
                      >
                        🖼️ {showGalleryPicker ? 'Hide Gallery' : 'Choose from Gallery'}
                      </button>
                    )}
                    {imagePreview && (
                      <button
                        type="button"
                        className="admin-btn-danger-outline"
                        onClick={handleRemoveImage}
                      >
                        🗑️ Remove Image (Use Default)
                      </button>
                    )}
                  </div>

                  {imagePreview ? (
                    <div className="upload-preview">
                      <img src={imagePreview} alt="Preview" />
                      <button
                        className="upload-preview-remove"
                        type="button"
                        title="Remove image"
                        onClick={handleRemoveImage}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="upload-zone" onClick={() => fileRef.current?.click()}>
                      <div className="upload-zone-icon">🍽️</div>
                      <p>No custom image — default icon will be shown. Click here to upload an image.</p>
                    </div>
                  )}

                  {showGalleryPicker && galleryImages.length > 0 && (
                    <div className="gallery-picker-grid">
                      {galleryImages.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          className="gallery-picker-item"
                          onClick={() => handleSelectGalleryImage(g.filename)}
                          title={g.caption || g.filename}
                        >
                          <img src={getImageUrl(`/uploads/${g.filename}`)} alt={g.caption || g.filename} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn"
                  style={{ color: 'var(--text-secondary)' }}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editItem ? 'Update Item' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
