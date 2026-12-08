import { useState, useEffect } from 'react';
import { menuItemsApi, getImageUrl } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function Wings() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'wings' })
      .then(setItems)
      .catch(console.error);
  }, []);

  const sauces = ['Honey Garlic', 'Buffalo', 'Lemon Pepper', 'Sweet Red Chili', 'Honey BBQ'];

  return (
    <section className="section" id="wings" style={{ background: 'var(--bg-secondary)' }}>
      <div className="container">
        <SectionTitle label="Crispy & Saucy" title="Wings" />
        <div className="stagger-children" ref={ref} style={{ maxWidth: '540px', margin: '0 auto' }}>
          {items.map(item => {
            const isUnavailable = item.is_available === 0 || item.is_available === false;
            return (
              <div className={`menu-card ${isUnavailable ? 'is-unavailable-card' : ''}`} key={item.id} style={{ marginBottom: 'var(--space-4)' }}>
                <div className="menu-card-image">
                  {item.image ? (
                    <img src={getImageUrl(item.image)} alt={item.name} loading="lazy" />
                  ) : (
                    <div className="placeholder-img">🍗</div>
                  )}
                  {(item.badge || isUnavailable) && (
                    <div className="menu-card-badge">
                      {item.badge && <span className="badge badge-gold">{item.badge}</span>}
                      {isUnavailable && <span className="badge badge-unavailable">Unavailable</span>}
                    </div>
                  )}
                </div>
                <div className="menu-card-body">
                  <h3 className="menu-card-name">{item.name}</h3>
                  {item.description && <p className="menu-card-description">{item.description}</p>}
                  <div className="menu-card-price">{item.price_label}</div>
                  {item.extras && item.extras.length > 0 && item.extras[0].price && (
                    <div className="size-options">
                      {item.extras.map((extra, i) => (
                        <div className="size-row" key={i}>
                          <span className="size-label">{extra.label}</span>
                          <span className="size-price">{extra.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="options-group" style={{ marginTop: '1rem' }}>
                    <h4>Choose Your Sauce</h4>
                    <div className="options-tags">
                      {sauces.map(s => <span className="option-tag" key={s}>{s}</span>)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
