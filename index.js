const OMDB_API_KEY = "f1ae5e8d";
const OMDB_URL = "https://www.omdbapi.com/";

const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const resultsInfo = document.querySelector("#resultsInfo");
const moviesGrid = document.querySelector("#moviesGrid");

let movies = [];
let currentQuery = "Marvel";
let latestRequest = 0;

function renderMovies() {
  const sortOrder = sortSelect.value;
  const sortedMovies = [...movies];

  if (sortOrder === "a-z") {
    sortedMovies.sort((first, second) =>
      first.Title.localeCompare(second.Title),
    );
  } else if (sortOrder === "z-a") {
    sortedMovies.sort((first, second) =>
      second.Title.localeCompare(first.Title),
    );
  } else if (sortOrder === "newest" || sortOrder === "oldest") {
    const direction = sortOrder === "newest" ? -1 : 1;
    sortedMovies.sort(
      (first, second) =>
        ((Number.parseInt(first.Year, 10) || 0) -
          (Number.parseInt(second.Year, 10) || 0)) *
        direction,
    );
  }

  moviesGrid.replaceChildren(
    ...sortedMovies.map((movie) => {
      const card = document.createElement("article");
      card.className = "movie-card";

      if (movie.Poster && movie.Poster !== "N/A") {
        const poster = document.createElement("img");
        poster.className = "movie-card__img";
        poster.src = movie.Poster;
        poster.alt = `${movie.Title} poster`;
        poster.loading = "lazy";
        poster.addEventListener("error", () => {
          poster.replaceWith(createPosterPlaceholder());
        }, { once: true });
        card.append(poster);
      } else {
        card.append(createPosterPlaceholder());
      }

      const title = document.createElement("h2");
      title.className = "movie-card__title";
      title.textContent = movie.Title;

      const year = document.createElement("p");
      year.className = "movie-card__year";
      year.textContent = movie.Year;

      card.append(title, year);
      return card;
    }),
  );
}

function createPosterPlaceholder() {
  const placeholder = document.createElement("div");
  placeholder.className = "movie-card__poster-placeholder";
  placeholder.textContent = "Movie Poster Not Available";
  return placeholder;
}

function showMessage(message) {
  moviesGrid.replaceChildren();
  const messageElement = document.createElement("p");
  messageElement.textContent = message;
  moviesGrid.append(messageElement);
}

async function searchMovies(query) {
  const requestId = ++latestRequest;
  currentQuery = query;
  resultsInfo.textContent = `Showing: ${query}`;
  showMessage("Loading movies...");

  if (OMDB_API_KEY === "YOUR_OMDB_API_KEY") {
    showMessage("Add your OMDb API key in index.js to load movies.");
    return;
  }

  const url = new URL(OMDB_URL);
  url.search = new URLSearchParams({
    apikey: OMDB_API_KEY,
    s: query,
    type: "movie",
  }).toString();

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed (${response.status}).`);
    }

    const data = await response.json();
    if (requestId !== latestRequest) return;

    if (data.Response === "False") {
      movies = [];
      resultsInfo.textContent = `Showing: ${query} (0 results)`;
      showMessage(data.Error || "No movies found.");
      return;
    }

    movies = data.Search || [];
    const resultCount = data.totalResults || movies.length;
    resultsInfo.textContent = `Showing: ${query} (${resultCount} results)`;
    renderMovies();
  } catch (error) {
    if (requestId !== latestRequest) return;
    movies = [];
    resultsInfo.textContent = `Showing: ${query}`;
    showMessage(
      error instanceof Error
        ? `Could not load movies: ${error.message}`
        : "Could not load movies. Please try again.",
    );
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (query) searchMovies(query);
});

sortSelect.addEventListener("change", renderMovies);

searchInput.value = currentQuery;
searchMovies(currentQuery);