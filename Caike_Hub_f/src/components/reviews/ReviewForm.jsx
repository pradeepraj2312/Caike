import { useState } from "react";

export function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ rating: Number(rating), comment });
        setComment("");
      }}
    >
      <label>
        Rating
        <input
          type="number"
          min="1"
          max="5"
          value={rating}
          onChange={(event) => setRating(event.target.value)}
        />
      </label>
      <label>
        Comment
        <textarea
          rows="3"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Tell us what you loved"
        />
      </label>
      <button className="btn" type="submit">
        Submit review
      </button>
    </form>
  );
}
