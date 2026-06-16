import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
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

  const sauces = ['Honey Garlic', 'Buffalo', 'Wet Lemon Pepper', 'Dry Lemon Pepper'];

  return (
    <section className="section" id="wings" style={{ background: 'var(--bg-secondary)' }}>
      <div className="container">
        <SectionTitle label="Crispy & Saucy" title="Wings" />
        <div className="stagger-children" ref={ref} style={{ maxWidth: '500px', margin: '0 auto' }}>
          {items.map(item => (
            <div className="menu-card" key={item.id} style={{ marginBottom: 'var(--space-4)' }}>
              <div className="menu-card-image">
                <div className="placeholder-img">🍗</div>
              </div>
              <div className="menu-card-body">
                <h3 className="menu-card-name">{item.name}</h3>
                <div className="menu-card-price">{item.price_label}</div>
                <div className="options-group" style={{ marginTop: '1rem' }}>
                  <h4>Choose Your Sauce</h4>
                  <div className="options-tags">
                    {sauces.map(s => <span className="option-tag" key={s}>{s}</span>)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
