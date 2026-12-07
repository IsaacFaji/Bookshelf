
const SEARCH_URL = "/openlibrary/search.json";

export const PAGE_SIZE = 20;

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

export async function searchBooks(
  query,
  page = 1,
  options = {}
) {
  if (!query.trim()) {
    return { books: [], total: 0 };
  }

  const {
    type = "all",
    sort = "relevance",
    genre = "",
    language = "",
    fromYear = "",
    toYear = ""
  } = options;

  const params = new URLSearchParams({
    fields: BOOK_FIELDS,
    limit: String(PAGE_SIZE),
    page: String(page)
  });

  const searchFields = {
    all: "q",
    title: "title",
    author: "author",
    isbn: "isbn"
  };

  params.set(
    searchFields[type] || "q",
    query.trim()
  );

  const filters = [];

  if (genre) {
    filters.push(`subject:"${genre}"`);
  }

  if (language) {
    filters.push(`language:${language}`);
  }

  if (fromYear || toYear) {
    const start = fromYear || "*";
    const end = toYear || "*";

    filters.push(
      `first_publish_year:[${start} TO ${end}]`
    );
  }

  if (filters.length > 0) {
    const existingQuery = params.get("q");

    params.set(
      "q",
      [
        existingQuery ? `(${existingQuery})` : "",
        ...filters
      ].filter(Boolean).join(" AND ")
    );
  }

  const sortOptions = {
  rating: "rating",
  readinglog: "readinglog",
  new: "new",
  old: "old"
};

if (sortOptions[sort]) {
  params.set("sort", sortOptions[sort]);
}

  const response = await fetch(
    `${SEARCH_URL}?${params}`,
    { signal: AbortSignal.timeout(15000) }
  );

  if (!response.ok) {
  console.error(
    "Open Library API error:",
    response.status
  );

  throw new Error(
    `Unable to retrieve books (HTTP ${response.status}). Please try again.`
  );
}

  const data = await response.json();

  const books = (data.docs || []).map((book) => ({
    id: book.key,
    title: book.title || "Unknown Title",
    author: book.author_name?.join(", ")
      || "Unknown Author",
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
