import { useState } from "react";
import { getCoverUrl } from "./booksApi";

export default function BookCard({ book }) {
  const coverUrl = getCoverUrl(book.coverId);
  const [coverFailed, setCoverFailed] = useState(false);

  return (
    <article className="catalog-book-card">

      <div className="catalog-book-cover">
        {coverUrl && !coverFailed ? (
          <img
            src={coverUrl}
            alt={`Cover of ${book.title}`}
            loading="lazy"
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <span>No Cover Available</span>
        )}
      </div>

      <h3>{book.title}</h3>

      <p>{book.author}</p>

      <p>{book.year || "Unknown Year"}</p>

      <p className="catalog-book-rating">
        {book.rating !== null && book.ratingCount > 0
          ? `★ ${book.rating.toFixed(1)} (${book.ratingCount} ratings)`
          : "Not yet rated"}
      </p>

    </article>
  );
}
