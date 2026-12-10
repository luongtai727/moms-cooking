export default function Hero() {
  return (
    <>
      <section className="hero" id="hero">
        <div className="hero-bg">
          <img
            src="https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=1920&q=80"
            alt="Seafood Boil at Yamy Seafood & Grill"
            fetchPriority="high"
          />
        </div>
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <h1 className="hero-logo-text">
            YAMY <span className="hero-logo-sub">SEAFOOD &amp; GRILL</span>
          </h1>
          <p className="hero-slogan">Made With Love, Served With Care</p>
          <p className="hero-subtitle">
            Seafood <span>•</span> Hibachi <span>•</span> Cajun Boil
          </p>

          <div className="services-row">
            <span className="service-badge">🍽️ Dine In</span>
            <span className="service-badge">📦 Take Out</span>
            <span className="service-badge">🎉 Catering</span>
          </div>

          <div className="hero-buttons" style={{ marginTop: '2rem' }}>
            <a href="#menu" className="btn btn-primary btn-lg" onClick={(e) => {
              e.preventDefault();
              document.querySelector('#favorites')?.scrollIntoView({ behavior: 'smooth' });
            }}>
              View Menu
            </a>
            <a href="tel:+17063443820" className="btn btn-outline btn-lg">
              📞 Call Now
            </a>
          </div>
        </div>
      </section>

      {/* Sticky Call Button - Mobile */}
      <a href="tel:+17063443820" className="sticky-call" aria-label="Call Yamy Seafood & Grill">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
        </svg>
        Call Now
      </a>
    </>
  );
}
