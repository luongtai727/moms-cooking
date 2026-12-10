import { useState, useEffect } from 'react';
import { menuItemsApi, getImageUrl } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const drinkEmojis = {
  'Tropical Lychee Fizz': '🍹',
  'Passion Fruit Boba Splash': '🧋',
  'Strawberry Sunset Soda': '🍓',
  'Peach Paradise Fizz': '🍑',
  'YAMY Pink Love Soda': '💗',
  'Yamy Pink Love Soda': '💗',
  'Shirley Temple': '🍒',
  'YAMY Milk Tea': '🧋',
  'YAMY Vietnamese Iced Coffee': '☕',
  'Iced Tea (Free Refills)': '🧊',
  'Soda (Free Refills)': '🥤',
  'Bottled Drinks': '🍾',
  'Canned Drinks': '🥫',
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
          {items.map(item => {
            const isUnavailable = item.is_available === 0 || item.is_available === false;
            return (
              <div className={`drink-card ${isUnavailable ? 'is-unavailable-card' : ''}`} key={item.id}>
                {item.image ? (
                  <div className="menu-card-image" style={{ borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-3)' }}>
                    <img src={getImageUrl(item.image)} alt={item.name} loading="lazy" />
                  </div>
                ) : (
                  <div className="drink-emoji">{drinkEmojis[item.name] || '🥤'}</div>
                )}
                <h3 className="drink-name">{item.name}</h3>
                {item.badge && <span className="badge badge-gold" style={{marginBottom: '0.5rem', marginRight: '0.35rem', display: 'inline-block'}}>{item.badge}</span>}
                {isUnavailable && <span className="badge badge-unavailable" style={{marginBottom: '0.5rem', display: 'inline-block'}}>Unavailable</span>}
                <div className="drink-price">{item.price_label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
