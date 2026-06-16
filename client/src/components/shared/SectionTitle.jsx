import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function SectionTitle({ label, title, id }) {
  const ref = useScrollReveal();
  return (
    <div className="section-title scroll-reveal" ref={ref} id={id}>
      {label && <span className="section-label">{label}</span>}
      <h2>{title}</h2>
      <div className="section-line"></div>
    </div>
  );
}
