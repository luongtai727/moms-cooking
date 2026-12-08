import { useState, useEffect, useRef } from 'react';
import { uploadApi, getImageUrl } from '../../utils/api';

export default function ImageManager() {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [editImage, setEditImage] = useState(null);
  const [form, setForm] = useState({ caption: '', category: '', display_order: 0 });
  const [replaceFile, setReplaceFile] = useState(null);
  const [replacePreview, setReplacePreview] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();
  const replaceRef = useRef();

  const load = () => uploadApi.getGallery().then(setImages).catch(console.error);
  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        await uploadApi.uploadImage(file, true, file.name.split('.')[0], '');
      }
      load();
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const openEdit = (img) => {
    setEditImage(img);
    setForm({
      caption: img.caption || '',
      category: img.category || '',
      display_order: img.display_order || 0,
    });
    setReplaceFile(null);
    setReplacePreview(getImageUrl(`/uploads/${img.filename}`));
  };

  const handleReplaceFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReplaceFile(file);
      setReplacePreview(URL.createObjectURL(file));
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editImage) return;
    setSaving(true);
    try {
      if (replaceFile) {
        await uploadApi.uploadImage(replaceFile, true, form.caption, form.category);
        await uploadApi.deleteImage(editImage.filename);
      } else {
        await uploadApi.updateGallery(editImage.id, form);
      }
      setEditImage(null);
      load();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (img) => {
    if (!confirm('Delete this image permanently?')) return;
    try {
      await uploadApi.deleteImage(img.filename);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Gallery Images</h1>
        <button className="btn btn-primary" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? '⏳ Uploading...' : '+ Upload Images'}
        </button>
        <input
          type="file"
          ref={fileRef}
          accept="image/*"
          multiple
          onChange={handleUpload}
          style={{ display: 'none' }}
        />
      </div>

      {images.length === 0 ? (
        <div className="admin-table-container">
          <div style={{ padding: 'var(--space-10)', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>📷</div>
            <p style={{ color: 'var(--text-secondary)' }}>
              No gallery images yet. Upload some images to get started.
            </p>
          </div>
        </div>
      ) : (
        <div className="admin-gallery-grid">
          {images.map((img) => (
            <div
              key={img.id}
              style={{
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ aspectRatio: '1/1', overflow: 'hidden' }}>
                <img
                  src={getImageUrl(`/uploads/${img.filename}`)}
                  alt={img.caption || img.filename}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div
                style={{
                  padding: 'var(--space-3)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {img.caption || img.filename}
                  </div>
                  {img.category && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {img.category}
                    </div>
                  )}
                </div>
                <div className="admin-table-actions">
                  <button
                    className="admin-btn-edit"
                    onClick={() => openEdit(img)}
                    title="Edit or replace image"
                  >
                    ✏️
                  </button>
                  <button
                    className="admin-btn-delete"
                    onClick={() => handleDelete(img)}
                    title="Delete image"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editImage && (
        <div className="modal-overlay" onClick={() => setEditImage(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Gallery Image</h3>
              <button className="modal-close" onClick={() => setEditImage(null)}>✕</button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Image Preview</label>
                  <input
                    type="file"
                    ref={replaceRef}
                    accept="image/*"
                    onChange={handleReplaceFileChange}
                    style={{ display: 'none' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                    <div className="upload-preview" style={{ marginTop: 0 }}>
                      <img src={replacePreview} alt={form.caption || 'Preview'} />
                    </div>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => replaceRef.current?.click()}
                    >
                      📷 Replace Image File
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>Caption</label>
                  <input
                    className="form-input"
                    value={form.caption}
                    onChange={(e) => setForm({ ...form, caption: e.target.value })}
                    placeholder="Photo caption"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category Tag</label>
                    <input
                      className="form-input"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      placeholder="e.g. seafood, grill"
                    />
                  </div>
                  <div className="form-group">
                    <label>Display Order</label>
                    <input
                      className="form-input"
                      type="number"
                      value={form.display_order}
                      onChange={(e) =>
                        setForm({ ...form, display_order: parseInt(e.target.value, 10) || 0 })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn"
                  style={{ color: 'var(--text-secondary)' }}
                  onClick={() => setEditImage(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
