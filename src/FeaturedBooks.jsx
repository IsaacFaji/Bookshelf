
import { useEffect, useState } from "react";
import { getFeaturedBooks } from "./booksApi";
import BookCard from "./BookCard";

export default function FeaturedBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadFeaturedBooks() {
      try {
        const result = await getFeaturedBooks();

        if (active) {
          setBooks(result);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFeaturedBooks();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="featured-section">

      <div className="section-heading">
        <div>
          <p className="eyebrow">
            HIGHLY RATED BY READERS
          </p>

          <h2>Featured Books</h2>
        </div>

        <p className="section-description">
          Discover highly rated books from the
          Open Library community.
        </p>
      </div>

      {loading && (
        <p>Loading featured books...</p>
      )}

      {error && (
        <p role="alert">{error}</p>
      )}

      {!loading && !error && (
        books.length > 0 ? (
          <div className="catalog-book-grid">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <p>No featured books available.</p>
        )
      )}

    </section>
  );
}
