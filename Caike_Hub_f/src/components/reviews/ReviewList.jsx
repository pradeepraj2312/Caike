export function ReviewList({ reviews = [] }) {
  if (!reviews.length) {
    return <p>No reviews yet.</p>;
  }

  return (
    <div className="review-list">
      {reviews.map((review) => (
        <article key={review._id} className="review-card">
          <div className="cake-meta">
            <strong>{review.user?.name || "User"}</strong>
            <span className="review-rating-badge">Cake rating {review.rating}/5</span>
          </div>
          <p>{review.comment || "No comment"}</p>
        </article>
      ))}
    </div>
  );
}
