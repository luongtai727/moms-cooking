import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import MenuCard from '../shared/MenuCard';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function BentoBox() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'bento-box' })
      .then(setItems)
      .catch(console.error);
  }, []);

  return (
    <section className="section" id="bento">
      <div className="container">
        <SectionTitle label="Japanese Style" title="Bento Box" />
        <div className="grid-3 stagger-children" ref={ref}>
          {items.map(item => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
