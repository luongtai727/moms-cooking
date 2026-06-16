import { useState, useEffect, useRef } from 'react';
import { uploadApi, getImageUrl } from '../../utils/api';

export default function ImageManager() {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const load = () => uploadApi.getGallery().then(setImages).catch(console.error);
  useEffect(() => { load(); }, []);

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

  const handleDelete = async (img) => {
    if (!confirm('Delete this image?')) return;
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
        <input type="file" ref={fileRef} accept="image/*" multiple onChange={handleUpload} style={{ display: 'none' }} />
      </div>

      {images.length === 0 ? (
        <div className="admin-table-container">
          <div style={{ padding: 'var(--space-10)', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-4)' }}>📷</div>
            <p style={{ color: 'var(--text-secondary)' }}>No gallery images yet. Upload some images to get started.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
          {images.map(img => (
            <div key={img.id} style={{
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-color)',
            }}>
              <div style={{ aspectRatio: '1/1', overflow: 'hidden' }}>
                <img
                  src={getImageUrl(`/uploads/${img.filename}`)}
                  alt={img.caption}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: 'var(--space-3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {img.caption || img.filename}
                </span>
                <button className="admin-btn-delete" onClick={() => handleDelete(img)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
