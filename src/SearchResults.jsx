import { useEffect, useState } from "react";
import { searchBooks, PAGE_SIZE } from "./booksApi";
import BookCard from "./BookCard";

export default function SearchResults() {
  const params = new URLSearchParams(
    window.location.search
  );

  const query = params.get("q") || "";
  const type = params.get("type") || "all";
  const sort = params.get("sort") || "relevance";
  const genre = params.get("genre") || "";
  const language = params.get("language") || "";
  const fromYear = params.get("fromYear") || "";
  const toYear = params.get("toYear") || "";

  const requestedPage = Number(params.get("page"));

  const page = Number.isSafeInteger(requestedPage)
    && requestedPage > 0
    ? requestedPage
    : 1;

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

        const result = await searchBooks(query, page, {
          type,
          sort,
          genre,
          language,
          fromYear,
          toYear
        });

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
  }, [
    query,
    page,
    type,
    sort,
    genre,
    language,
    fromYear,
    toYear
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  function changePage(nextPage) {
    const nextParams = new URLSearchParams(
      window.location.search
    );

    nextParams.set("page", String(nextPage));

    window.location.href = `/search?${nextParams}`;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const start = formData.get("fromYear");
    const end = formData.get("toYear");

    if (start && end && Number(start) > Number(end)) {
      alert("The starting year must be before or equal to the ending year.");
      return;
    }

    const nextParams = new URLSearchParams();

    for (const [key, value] of formData.entries()) {
      if (value.trim()) {
        nextParams.set(key, value.trim());
      }
    }

    nextParams.set("page", "1");

    window.location.href = `/search?${nextParams}`;
  }

  function resetFilters() {
    const nextParams = new URLSearchParams({
      q: query,
      type
    });

    window.location.href = `/search?${nextParams}`;
  }

  return (
    <main className="catalog-search-page">

      <h1>Search Books</h1>

      <form onSubmit={handleSubmit}>

        <div className="catalog-search-form">

          <select
            name="type"
            defaultValue={type}
            aria-label="Search type"
          >
            <option value="all">All Fields</option>
            <option value="title">Title</option>
            <option value="author">Author</option>
            <option value="isbn">ISBN</option>
          </select>

          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search for books..."
            aria-label="Search books"
            required
          />

          <button type="submit">Search</button>

        </div>

        <div className="catalog-filters">

          <label>
            Sort by
            <select name="sort" defaultValue={sort}>
              <option value="relevance">Relevance</option>
              <option value="rating">Top Rated</option>
	      <option value="readinglog">Most Popular</option>
              <option value="new">Newest First</option>
              <option value="old">Oldest First</option>
            </select>
          </label>

          <label>
            Genre
            <select name="genre" defaultValue={genre}>
              <option value="">All Genres</option>
              <option value="fiction">Fiction</option>
              <option value="fantasy">Fantasy</option>
              <option value="science fiction">Science Fiction</option>
              <option value="horror">Horror</option>
              <option value="mystery">Mystery</option>
              <option value="romance">Romance</option>
              <option value="history">History</option>
              <option value="biography">Biography</option>
            </select>
          </label>

          <label>
            Language
            <select name="language" defaultValue={language}>
              <option value="">All Languages</option>
              <option value="eng">English</option>
              <option value="spa">Spanish</option>
              <option value="fre">French</option>
              <option value="ger">German</option>
              <option value="ita">Italian</option>
              <option value="jpn">Japanese</option>
            </select>
          </label>

          <label>
            From Year
            <input
              type="number"
              name="fromYear"
              min="1"
              max={new Date().getFullYear()}
              defaultValue={fromYear}
              placeholder="Any"
            />
          </label>

          <label>
            To Year
            <input
              type="number"
              name="toYear"
              min="1"
              max={new Date().getFullYear()}
              defaultValue={toYear}
              placeholder="Any"
            />
          </label>

          <div className="catalog-filter-actions">
            <button type="submit">
              Apply Filters
            </button>

            <button
              type="button"
              className="catalog-reset-button"
              onClick={resetFilters}
            >
              Reset
            </button>
          </div>

        </div>

      </form>

      {loading && <p>Searching for books...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <h2>Results for "{query}"</h2>

          <p>{total.toLocaleString()} books found</p>

          {books.length === 0 ? (
            <p>No books found. Try changing your search or filters.</p>
          ) : (
            <div className="catalog-book-grid">
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="catalog-pagination">

              <button
                type="button"
                disabled={page <= 1}
                onClick={() => changePage(page - 1)}
              >
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => changePage(page + 1)}
              >
                Next
              </button>

            </div>
          )}
        </>
      )}

    </main>
  );
}
