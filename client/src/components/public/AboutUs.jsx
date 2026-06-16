import SectionTitle from '../shared/SectionTitle';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function AboutUs() {
  const ref = useScrollReveal();

  return (
    <section className="section about-section" id="about">
      <div className="container">
        <SectionTitle label="Our Story" title="About Us" />
        <div className="about-content scroll-reveal" ref={ref}>
          <p className="about-text">
            Mom's Cooking combines Japanese Iron Grill traditions with Southern Cajun Seafood flavors 
            to create unforgettable meals made fresh to order. Every dish is prepared with the same love 
            and care that a mother puts into cooking for her family.
          </p>

          <div className="about-features">
            <div className="about-feature">
              <div className="about-feature-icon">🦐</div>
              <h4>Fresh Seafood</h4>
            </div>
            <div className="about-feature">
              <div className="about-feature-icon">🍗</div>
              <h4>Fresh Wings</h4>
            </div>
            <div className="about-feature">
              <div className="about-feature-icon">🔥</div>
              <h4>Fresh Iron Grill</h4>
            </div>
          </div>

          <p className="about-quote">
            "Made With Love, Served With Care."
          </p>
        </div>
      </div>
    </section>
  );
}
