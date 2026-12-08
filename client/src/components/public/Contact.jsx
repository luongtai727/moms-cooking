import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function Contact() {
  const ref = useScrollReveal();

  return (
    <section className="section contact-section" id="contact">
      <div className="container">
        <div className="contact-grid scroll-reveal" ref={ref}>
          <div className="contact-info">
            <h3>Yamy Seafood &amp; Grill</h3>
            
            <div className="contact-detail">
              <span className="contact-detail-icon">📍</span>
              <div className="contact-detail-text">
                <h4>Address</h4>
                <p>29 Main St., Ste 100<br />Dawsonville, GA 30534</p>
              </div>
            </div>

            <div className="contact-detail">
              <span className="contact-detail-icon">📞</span>
              <div className="contact-detail-text">
                <h4>Phone</h4>
                <p><a href="tel:+17063443820">(706) 344-3820</a></p>
              </div>
            </div>

            <div className="contact-detail">
              <span className="contact-detail-icon">🕐</span>
              <div className="contact-detail-text">
                <h4>Services</h4>
                <p>Dine In • Take Out • Catering</p>
              </div>
            </div>

            <div className="contact-buttons">
              <a href="tel:+17063443820" className="btn btn-primary btn-lg">
                📞 Call Now
              </a>
              <a 
                href="https://www.google.com/maps/dir/?api=1&destination=29+Main+St+Ste+100+Dawsonville+GA+30534"
                target="_blank" 
                rel="noopener noreferrer"
                className="btn btn-gold btn-lg"
              >
                📍 Get Directions
              </a>
            </div>
          </div>

          <div className="contact-map">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3303.5!2d-84.12!3d34.42!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzTCsDI1JzA2LjAiTiA4NMKwMDcnMTIuMCJX!5e0!3m2!1sen!2sus!4v1"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '350px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Yamy Seafood & Grill Location"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}
