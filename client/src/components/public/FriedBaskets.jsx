import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import MenuCard from '../shared/MenuCard';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function FriedBaskets() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'fried-baskets' })
      .then(setItems)
      .catch(console.error);
  }, []);

  return (
    <section className="section" id="fried-baskets">
      <div className="container">
        <SectionTitle label="Golden Crispy" title="Fried Seafood Baskets" />
        <div className="grid-3 stagger-children" ref={ref}>
          {items.map(item => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
