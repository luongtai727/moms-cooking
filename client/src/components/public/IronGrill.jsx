import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import MenuCard from '../shared/MenuCard';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function IronGrill() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'iron-grill' })
      .then(setItems)
      .catch(console.error);
  }, []);

  return (
    <section className="section" id="iron-grill" style={{ background: 'var(--bg-secondary)' }}>
      <div className="container">
        <SectionTitle label="Sizzling Hot" title="Iron Grill Specialties" />
        <div className="grid-3 stagger-children" ref={ref}>
          {items.map(item => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
