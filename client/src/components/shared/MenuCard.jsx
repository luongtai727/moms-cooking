import { getImageUrl } from '../../utils/api';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function MenuCard({ item, featured = false, showImage = true }) {
  const ref = useScrollReveal();
  const isUnavailable = item.is_available === 0 || item.is_available === false;

  return (
    <div className={`menu-card ${featured ? 'featured' : ''} ${isUnavailable ? 'is-unavailable-card' : ''} scroll-reveal`} ref={ref}>
      {showImage && (
        <div className="menu-card-image">
          {item.image ? (
            <img src={getImageUrl(item.image)} alt={item.name} loading="lazy" />
          ) : (
            <div className="placeholder-img">{item.category_slug === 'iron-grill' ? '🔥' : item.category_slug === 'bento-box' ? '🍱' : item.category_slug === 'sizzling-plates' ? '🍳' : item.category_slug === 'seafood-boil' ? '🦐' : item.category_slug === 'wings' ? '🍗' : item.category_slug === 'fried-baskets' ? '🧺' : '🍽️'}</div>
          )}
          {(item.badge || isUnavailable) && (
            <div className="menu-card-badge">
              {item.badge && (
                <span className={`badge ${item.badge === 'BEST SELLER' ? 'badge-red' : 'badge-gold'}`}>
                  {item.badge}
                </span>
              )}
              {isUnavailable && (
                <span className="badge badge-unavailable">Unavailable</span>
              )}
            </div>
          )}
        </div>
      )}
      <div className="menu-card-body">
        <h3 className="menu-card-name">{item.name}</h3>
        {item.description && <p className="menu-card-description">{item.description}</p>}
        <div className="menu-card-price">{item.price_label}</div>
        {item.extras && item.extras.length > 0 && item.extras[0].price && (
          <div className="size-options">
            {item.extras.map((extra, i) => (
              <div className="size-row" key={i}>
                <span className="size-label">{extra.label}</span>
                <span className="size-price">{extra.price}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
