import { useEffect, useState } from "react";
import { searchBooks } from "./booksApi";
import BookCard from "./BookCard";

export default function SearchResults() {
  const params = new URLSearchParams(window.location.search);
  const query = params.get("q") || "";

  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBooks() {
      try {
        setLoading(true);
        setError("");

        const result = await searchBooks(query);

        if (active) {
          setBooks(result.books);
          setTotal(result.total);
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

    loadBooks();

    return () => {
      active = false;
    };
  }, [query]);

  return (
    <main className="catalog-search-page">

      <h1>Search Books</h1>

      <form action="/search" method="GET"
        className="catalog-search-form">

        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search by title, author or ISBN"
          required
        />

        <button type="submit">Search</button>

      </form>

      {loading && <p>Searching for books...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <h2>Results for "{query}"</h2>

          <p>{total.toLocaleString()} books found</p>

          {books.length === 0 ? (
            <p>No books found. Try another search.</p>
          ) : (
            <div className="catalog-book-grid">
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </>
      )}

    </main>
  );
}
