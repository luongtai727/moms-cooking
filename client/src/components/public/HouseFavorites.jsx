import { useState, useEffect } from 'react';
import { menuItemsApi, getImageUrl } from '../../utils/api';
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
    'Yamy Seafood Experience': [
      '8 Boiled Shrimp combo',
      '1 pc Cajun Sausage',
      '2 pcs Fried Catfish & 5 Fried Shrimp',
      'Fries, Hush Puppies & Coleslaw',
      'Save $18.94 ($47.93 Value)',
    ],
    'Family Seafood Feast': [
      '2 Snow Crab Clusters',
      '3 lb Crawfish & 3 lb Black Mussels',
      '24 Shrimp',
      '4 Classic Sides (Perfect for 4 Adults)',
    ],
    'Fried Sampler': [
      'Choose any 3: Catfish, Shrimp, Oyster, Chicken Tenders, Cajun Pork Strips',
      'Basket includes Fries, Hush Puppies & Coleslaw',
    ],
  };

  return (
    <section className="section" id="favorites">
      <div className="container">
        <SectionTitle label="Our Best" title="House Favorites" />
        <div className="grid-2 stagger-children" ref={ref}>
          {items.map(item => {
            const isUnavailable = item.is_available === 0 || item.is_available === false;
            return (
              <div className={`menu-card-lg ${isUnavailable ? 'is-unavailable-card' : ''}`} key={item.id}>
                {item.image && (
                  <div className="menu-card-image">
                    <img src={getImageUrl(item.image)} alt={item.name} loading="lazy" />
                  </div>
                )}
                <div className="menu-card-lg-body">
                  <div className="menu-card-lg-header">
                    <div>
                      <h3 className="menu-card-lg-name">{item.name}</h3>
                      {item.badge && <span className={`badge ${item.badge === 'BEST VALUE' ? 'badge-gold' : 'badge-red'}`} style={{marginTop: '0.5rem', marginRight: '0.5rem', display: 'inline-block'}}>{item.badge}</span>}
                      {isUnavailable && <span className="badge badge-unavailable" style={{marginTop: '0.5rem', display: 'inline-block'}}>Unavailable</span>}
                    </div>
                    <span className="menu-card-lg-price">{item.price_label}</span>
                  </div>
                  {comboDetails[item.name] ? (
                    <div className="menu-card-lg-includes">
                      <h4>Includes</h4>
                      <ul>
                        {comboDetails[item.name].map((inc, i) => (
                          <li key={i}>{inc}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    item.description && (
                      <p className="menu-card-description" style={{ marginTop: '0.75rem' }}>
                        {item.description}
                      </p>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
