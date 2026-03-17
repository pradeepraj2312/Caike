import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/format";

export function CakeCard({ cake, rating = 0, onAdd }) {
  return (
    <article className="cake-card">
      <div className="cake-card-badge">Kid favorite</div>
      <img
        src={cake.imageUrl || "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=600"}
        alt={cake.name}
      />
      <div className="cake-card-body">
        <h3>{cake.name}</h3>
        <p>{cake.description || "No description available"}</p>
        <div className="cake-meta">
          <span>{formatCurrency(cake.price)}</span>
          <span className="rating-chip">Rating {Number(rating).toFixed(1)}</span>
        </div>
        <div className="row-actions">
          <Link className="btn ghost" to={`/catalog/${cake._id}`}>
            Details
          </Link>
          <button type="button" className="btn" onClick={() => onAdd(cake._id)}>
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
