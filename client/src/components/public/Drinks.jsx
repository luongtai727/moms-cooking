import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const drinkEmojis = {
  'Tropical Lychee Fizz': '🍹',
  'Passion Fruit Boba Splash': '🧋',
  'Strawberry Sunset Soda': '🍓',
  'Peach Paradise Fizz': '🍑',
  "Mom's Pink Love Soda": '💗',
  'Shirley Temple': '🍒',
};

export default function Drinks() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'drinks' })
      .then(setItems)
      .catch(console.error);
  }, []);

  return (
    <section className="section" id="drinks">
      <div className="container">
        <SectionTitle label="Cool & Refreshing" title="Drinks & Refreshers" />
        <div className="grid-3 stagger-children" ref={ref}>
          {items.map(item => (
            <div className="drink-card" key={item.id}>
              <div className="drink-emoji">{drinkEmojis[item.name] || '🥤'}</div>
              <h3 className="drink-name">{item.name}</h3>
              {item.badge && <span className="badge badge-gold" style={{marginBottom: '0.5rem', display: 'inline-block'}}>{item.badge}</span>}
              <div className="drink-price">{item.price_label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
