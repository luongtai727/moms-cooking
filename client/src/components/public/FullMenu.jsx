import { useState, useEffect } from 'react';
import { categoriesApi, menuItemsApi } from '../../utils/api';
import SectionTitle from '../shared/SectionTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function FullMenu() {
  const [categories, setCategories] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [openCat, setOpenCat] = useState(null);
  const ref = useScrollReveal();

  useEffect(() => {
    Promise.all([
      categoriesApi.getAll(),
      menuItemsApi.getAll(),
    ]).then(([cats, items]) => {
      setCategories(cats);
      setAllItems(items);
    }).catch(console.error);
  }, []);

  const toggleCat = (id) => {
    setOpenCat(prev => prev === id ? null : id);
  };

  return (
    <section className="section" id="menu" style={{ background: 'var(--bg-secondary)' }}>
      <div className="container">
        <SectionTitle label="Everything We Offer" title="Full Menu" />
        <div className="accordion scroll-reveal stagger-children" ref={ref} style={{ maxWidth: '700px', margin: '0 auto' }}>
          {categories.map(cat => {
            const catItems = allItems.filter(i => i.category_id === cat.id);
            return (
              <div className="accordion-item" key={cat.id}>
                <button className="accordion-header" onClick={() => toggleCat(cat.id)}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span className="category-icon">{cat.icon}</span>
                    {cat.name}
                    <span style={{ 
                      marginLeft: '0.75rem', 
                      fontSize: '0.75rem', 
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-body)',
                      fontWeight: 400
                    }}>
                      ({catItems.length})
                    </span>
                  </div>
                  <span className="icon">{openCat === cat.id ? '▲' : '▼'}</span>
                </button>
                <div className={`accordion-content ${openCat === cat.id ? 'open' : ''}`}>
                  <div className="accordion-body">
                    {catItems.map(item => (
                      <div className="accordion-menu-item" key={item.id}>
                        <div>
                          <div className="accordion-menu-item-name">
                            {item.name}
                            {item.badge && <span className="badge badge-red" style={{marginLeft: '0.5rem', fontSize: '0.6rem'}}>{item.badge}</span>}
                          </div>
                          {item.description && <div className="accordion-menu-item-desc">{item.description}</div>}
                        </div>
                        <span className="accordion-menu-item-price">{item.price_label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
