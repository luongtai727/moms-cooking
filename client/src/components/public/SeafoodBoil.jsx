import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import MenuCard from '../shared/MenuCard';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function SeafoodBoil() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'seafood-boil' })
      .then(setItems)
      .catch(console.error);
  }, []);

  const sauces = ['Garlic Butter', 'Cajun'];
  const includes = ['Corn', 'Potato', 'Egg', 'Broccoli'];

  return (
    <section className="section seafood-boil-section" id="seafood">
      <div className="container">
        <SectionTitle label="⭐ Most Popular" title="Seafood Boil" />
        
        <div className="grid-3 stagger-children" ref={ref}>
          {items.map(item => (
            <MenuCard key={item.id} item={item} featured />
          ))}
        </div>

        {/* Sauce & Combo Includes */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', maxWidth: '600px', margin: '3rem auto 0' }}>
          <div className="options-group">
            <h4>🌶️ Choose Sauce</h4>
            <div className="options-tags">
              {sauces.map(s => <span className="option-tag" key={s}>{s}</span>)}
            </div>
          </div>
          <div className="options-group">
            <h4>🌽 Includes</h4>
            <div className="options-tags">
              {includes.map(s => <span className="option-tag" key={s}>{s}</span>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
