import { useState, useEffect } from 'react';
import { menuItemsApi, getImageUrl } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function SpecialRice() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'special-rice' })
      .then(setItems)
      .catch(console.error);
  }, []);

  const addProteins = items[0]?.extras?.filter(e => e.price) || [];
  const riceImage = items.find(i => i.image)?.image;

  return (
    <section className="section" id="special-rice" style={{ background: 'var(--bg-secondary)' }}>
      <div className="container">
        <SectionTitle label="Signature Dish" title="Yamy Special Rice" />
        <div className="stagger-children" ref={ref} style={{ maxWidth: '500px', margin: '0 auto' }}>
          <div className="menu-card">
            <div className="menu-card-image">
              {riceImage ? (
                <img src={getImageUrl(riceImage)} alt="Yamy Special Rice" loading="lazy" />
              ) : (
                <div className="placeholder-img">🍚</div>
              )}
            </div>
            <div className="menu-card-body">
              <h3 className="menu-card-name">Yamy Special Rice</h3>
              <p className="menu-card-description">Fresh fried rice with egg, onion, carrots and our signature house seasoning. You choose: Chicken or Shrimp.</p>
              <div className="size-options">
                {items.map(item => {
                  const isUnavailable = item.is_available === 0 || item.is_available === false;
                  const size = item.name
                    .replace("Yamy Special Rice — ", "")
                    .replace("Yamy Special Iron Rice — ", "")
                    .replace("Mom's Special Rice — ", "")
                    .replace("Yamy Special Rice", "Regular")
                    .replace("Yamy Special Iron Rice", "Regular")
                    .replace("Mom's Special Rice", "Regular");
                  return (
                    <div className="size-row" key={item.id}>
                      <span className="size-label">
                        {size}
                        {isUnavailable && <span className="badge badge-unavailable" style={{ marginLeft: '0.5rem' }}>Unavailable</span>}
                      </span>
                      <span className="size-price">{item.price_label}</span>
                    </div>
                  );
                })}
              </div>
              {addProteins.length > 0 && (
                <div className="options-group" style={{ marginTop: '1rem' }}>
                  <h4>Add Protein</h4>
                  <div className="size-options" style={{ marginTop: '0.5rem' }}>
                    {addProteins.map((p, i) => (
                      <div className="size-row" key={i}>
                        <span className="size-label">{p.label}</span>
                        <span className="size-price">{p.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
