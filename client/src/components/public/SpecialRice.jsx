import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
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

  return (
    <section className="section" id="special-rice" style={{ background: 'var(--bg-secondary)' }}>
      <div className="container">
        <SectionTitle label="Signature Dish" title="Mom's Special Rice" />
        <div className="stagger-children" ref={ref} style={{ maxWidth: '500px', margin: '0 auto' }}>
          <div className="menu-card">
            <div className="menu-card-image">
              <div className="placeholder-img">🍚</div>
            </div>
            <div className="menu-card-body">
              <h3 className="menu-card-name">Mom's Special Rice</h3>
              <p className="menu-card-description">Our signature fried rice — a fan favorite!</p>
              <div className="size-options">
                {items.map(item => {
                  const size = item.name.replace("Mom's Special Rice — ", "").replace("Mom's Special Rice", "Regular");
                  return (
                    <div className="size-row" key={item.id}>
                      <span className="size-label">{size}</span>
                      <span className="size-price">{item.price_label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
