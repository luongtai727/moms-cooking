import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import MenuCard from '../shared/MenuCard';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function SizzlingPlates() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'sizzling-plates' })
      .then(setItems)
      .catch(console.error);
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="section" id="sizzling-plates" style={{ background: 'var(--bg-secondary)' }}>
      <div className="container">
        <SectionTitle label="Dine-In Only • Served Hot" title="Yamy Signature Sizzling Plates" />
        <p
          style={{
            textAlign: 'center',
            maxWidth: '720px',
            margin: '-1.5rem auto 2.5rem',
            color: 'var(--text-secondary)',
            fontWeight: 500,
          }}
        >
          Served with Garlic Butter Sauce, Two Fried Eggs, Onions &amp; Bell Peppers + Choice of French Fries or Steamed Rice. Dine-in only (not available for To-Go orders).
        </p>
        <div className="grid-2 stagger-children" ref={ref}>
          {items.map(item => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
