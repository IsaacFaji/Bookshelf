const SEARCH_URL = "/openlibrary/search.json";

const BOOK_FIELDS = [
  "key",
  "title",
  "author_name",
  "first_publish_year",
  "cover_i",
  "ratings_average",
  "ratings_count",
  "subject",
  "language"
].join(",");

export async function searchBooks(query, page = 1) {
  if (!query.trim()) {
    return { books: [], total: 0 };
  }

  const params = new URLSearchParams({
    q: query.trim(),
    fields: BOOK_FIELDS,
    limit: "20",
    page: String(page)
  });

  const response = await fetch(
    `${SEARCH_URL}?${params}`,
    { signal: AbortSignal.timeout(15000) }
  );

  if (!response.ok) {
    throw new Error("Unable to retrieve books. Please try again.");
  }

  const data = await response.json();

  const books = data.docs.map((book) => ({
    id: book.key,
    title: book.title || "Unknown Title",
    author: book.author_name?.join(", ") || "Unknown Author",
    year: book.first_publish_year || null,
    coverId: book.cover_i || null,
    rating: book.ratings_average ?? null,
    ratingCount: book.ratings_count || 0,
    subjects: book.subject || [],
    languages: book.language || []
  }));

  return {
    books,
    total: data.numFound ?? data.num_found ?? 0
  };
}

export function getCoverUrl(coverId) {
  if (!coverId) {
    return null;
  }

  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg?default=false`;
}
