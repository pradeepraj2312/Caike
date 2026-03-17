import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import { cakeService } from "../services/cakeService";
import { cartService } from "../services/cartService";
import "../styles/CakeDetailPage.css";
import { reviewService } from "../services/reviewService";
import { ReviewForm } from "../components/reviews/ReviewForm";
import { ReviewList } from "../components/reviews/ReviewList";
import { formatCurrency } from "../utils/format";

export function CakeDetailPage() {
  const { cakeId } = useParams();
  const { token, notify, setCartCount } = useApp();
  const [cake, setCake] = useState(null);
  const [ratings, setRatings] = useState({ averageRating: 0, reviews: [], reviewCount: 0 });

  useEffect(() => {
    async function load() {
      try {
        const [cakeData, reviewData] = await Promise.all([
          cakeService.details(cakeId),
          reviewService.listForCake(cakeId),
        ]);
        setCake(cakeData.cake);
        setRatings(reviewData);
      } catch (error) {
        notify(error.message, "error");
      }
    }

    load();
  }, [cakeId, notify]);

  async function addToCart() {
    if (!token) {
      notify("Please login to add to cart", "warning");
      return;
    }

    try {
      const data = await cartService.add({ cakeId, quantity: 1 }, token);
      const count = (data.cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
      notify("Cake added to cart", "success");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  async function submitReview(payload) {
    if (!token) {
      notify("Login required for reviews", "warning");
      return;
    }

    try {
      await reviewService.submit({ ...payload, cakeId }, token);
      const reviewData = await reviewService.listForCake(cakeId);
      setRatings(reviewData);
      notify("Review saved", "success");
    } catch (error) {
      notify(error.message, "error");
    }
  }

  if (!cake) {
    return <p>Loading cake details...</p>;
  }

  return (
    <div className="stack-lg">
      <section className="detail-grid">
        <img
          className="detail-image"
          src={cake.imageUrl || "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=900"}
          alt={cake.name}
        />
        <article className="stack">
          <h1>{cake.name}</h1>
          <p>{cake.description || "No description"}</p>
          <div className="cake-meta">
            <strong>{formatCurrency(cake.price)}</strong>
            <span>
              Avg rating {Number(ratings.averageRating || 0).toFixed(1)} ({ratings.reviewCount})
            </span>
          </div>
          <div className="row-actions">
            <button type="button" className="btn" onClick={addToCart}>
              Add to cart
            </button>
            <Link className="btn ghost" to="/customization">
              Customize with AI
            </Link>
          </div>
        </article>
      </section>

      <section className="grid-two">
        <article className="panel">
          <h2>Add review</h2>
          <ReviewForm onSubmit={submitReview} />
        </article>
        <article className="panel">
          <h2>Customer reviews</h2>
          <ReviewList reviews={ratings.reviews} />
        </article>
      </section>
    </div>
  );
}
