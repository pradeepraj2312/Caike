import { Link } from "react-router-dom";
import "../styles/HomePage.css";

export function HomePage() {
  return (
    <div className="stack-lg">
      <section className="hero-panel">
        <p className="eyebrow">Artisan + AI</p>
        <h1>Build cakes that start conversations.</h1>
        <p>
          Discover signature flavors, generate design ideas from prompts or photos,
          and watch your order move from placed to delivered.
        </p>
        <div className="row-actions hero-actions">
          <Link className="btn" to="/customization">
            Start AI Customization
          </Link>
          <Link className="btn ghost" to="/catalog">
            Explore Catalog
          </Link>
        </div>
        <div className="hero-metrics" aria-label="Platform highlights">
          <article className="metric-card">
            <h3>1200+</h3>
            <p>Custom cakes delivered this month</p>
          </article>
          <article className="metric-card">
            <h3>4.8/5</h3>
            <p>Average customer design satisfaction</p>
          </article>
          <article className="metric-card">
            <h3>45 min</h3>
            <p>Average first concept turnaround</p>
          </article>
        </div>
      </section>

      <section className="grid-two">
        <article className="promo-card">
          <h3>Weekend Offer</h3>
          <p>Free delivery for orders above Rs 1499.</p>
        </article>
        <article className="promo-card">
          <h3>Wedding Tasting Kits</h3>
          <p>Book a tasting and preview 8 premium frosting combinations.</p>
        </article>
      </section>

      <section>
        <h2>Featured cakes</h2>
        <div className="feature-row">
          {[
            "Velvet Eclipse",
            "Mango Marble",
            "Hazelnut Symphony",
            "Ruby Citrus Cloud",
          ].map((item) => (
            <article key={item} className="feature-tile">
              <h4>{item}</h4>
              <p>Chef-curated with custom finish options.</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
