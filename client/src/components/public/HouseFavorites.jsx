import { useState, useEffect } from 'react';
import { menuItemsApi } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function HouseFavorites() {
  const [items, setItems] = useState([]);
  const ref = useScrollReveal();

  useEffect(() => {
    menuItemsApi.getAll({ category_slug: 'house-favorites' })
      .then(setItems)
      .catch(console.error);
  }, []);

  const comboDetails = {
    'Date Night Combo': ['Iron Grilled Chicken or Shrimp', 'Large Mom\'s Special Rice', '6 Fried Shrimp', '6 Gyoza', '2 Drinks'],
    'Family Feast': ['Variety of Iron Grill options', 'Large Special Rice', 'Wings (14 pcs)', 'Gyoza (12 pcs)', '4 Drinks'],
    'Party Pack': ['Iron Grill Platter', '2 Large Special Rice', 'Wings (21 pcs)', 'Fried Shrimp (18 pcs)', 'Gyoza (12 pcs)', '6 Drinks'],
    'Ultimate Crew Feast': ['Double Iron Grill Platter', '3 Large Special Rice', 'Wings (28 pcs)', 'Fried Shrimp (24 pcs)', 'Gyoza (18 pcs)', '10 Drinks'],
  };

  return (
    <section className="section" id="favorites">
      <div className="container">
        <SectionTitle label="Our Best" title="House Favorites" />
        <div className="grid-2 stagger-children" ref={ref}>
          {items.map(item => (
            <div className="menu-card-lg" key={item.id}>
              <div className="menu-card-lg-body">
                <div className="menu-card-lg-header">
                  <div>
                    <h3 className="menu-card-lg-name">{item.name}</h3>
                    {item.badge && <span className={`badge ${item.badge === 'BEST VALUE' ? 'badge-gold' : 'badge-red'}`} style={{marginTop: '0.5rem', display: 'inline-block'}}>{item.badge}</span>}
                  </div>
                  <span className="menu-card-lg-price">{item.price_label}</span>
                </div>
                {comboDetails[item.name] && (
                  <div className="menu-card-lg-includes">
                    <h4>Includes</h4>
                    <ul>
                      {comboDetails[item.name].map((inc, i) => (
                        <li key={i}>{inc}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
