import { useState, useEffect } from 'react';
import SectionTitle from '../shared/SectionTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { uploadApi, getImageUrl } from '../../utils/api';

const DEFAULT_GALLERY_ITEMS = [
  { id: 1, src: 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=600&q=80', caption: 'Seafood Boil', category: 'seafood' },
  { id: 2, src: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=600&q=80', caption: 'Bento Box', category: 'bento' },
  { id: 3, src: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', caption: 'Iron Grill', category: 'grill' },
  { id: 4, src: 'https://images.unsplash.com/photo-1527477396000-e27163b4bcd1?w=600&q=80', caption: 'Wings', category: 'wings' },
  { id: 5, src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80', caption: 'Restaurant Interior', category: 'interior' },
  { id: 6, src: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80', caption: 'Signature Dishes', category: 'signature' },
  { id: 7, src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80', caption: 'Fresh Ingredients', category: 'signature' },
  { id: 8, src: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=600&q=80', caption: 'Plated Perfection', category: 'signature' },
];

export default function Gallery() {
  const [galleryItems, setGalleryItems] = useState(DEFAULT_GALLERY_ITEMS);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const ref = useScrollReveal();

  useEffect(() => {
    uploadApi.getGallery()
      .then(data => {
        if (data && data.length > 0) {
          const items = data.map(item => ({
            id: item.id,
            src: getImageUrl(`/uploads/${item.filename}`),
            caption: item.caption,
            category: item.category
          }));
          setGalleryItems(items);
        } else {
          setGalleryItems(DEFAULT_GALLERY_ITEMS);
        }
      })
      .catch(err => {
        console.error('Error fetching gallery:', err);
        setGalleryItems(DEFAULT_GALLERY_ITEMS);
      });
  }, []);

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const prevImage = () => setLightboxIndex(i => (i > 0 ? i - 1 : galleryItems.length - 1));
  const nextImage = () => setLightboxIndex(i => (i < galleryItems.length - 1 ? i + 1 : 0));

  return (
    <section className="section" id="gallery">
      <div className="container">
        <SectionTitle label="Our Kitchen" title="Gallery" />
        <div className="gallery-grid scroll-reveal stagger-children" ref={ref}>
          {galleryItems.map((item, i) => (
            <div className="gallery-item" key={item.id} onClick={() => openLightbox(i)} style={{
              aspectRatio: i % 3 === 0 ? '3/4' : i % 3 === 1 ? '4/3' : '1/1',
            }}>
              <img src={item.src} alt={item.caption} loading="lazy" />
              <div className="gallery-item-overlay">
                <span>{item.caption}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div className="lightbox" onClick={closeLightbox}>
          <button className="lightbox-close" onClick={closeLightbox}>✕</button>
          <button className="lightbox-nav lightbox-prev" onClick={(e) => { e.stopPropagation(); prevImage(); }}>‹</button>
          <img
            className="lightbox-image"
            src={galleryItems[lightboxIndex].src.replace('w=600', 'w=1200')}
            alt={galleryItems[lightboxIndex].caption}
            onClick={(e) => e.stopPropagation()}
          />
          <button className="lightbox-nav lightbox-next" onClick={(e) => { e.stopPropagation(); nextImage(); }}>›</button>
          <div className="lightbox-caption">{galleryItems[lightboxIndex].caption}</div>
        </div>
      )}
    </section>
  );
}

