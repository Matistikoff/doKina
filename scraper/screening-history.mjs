import { moviesMatch } from "./deduplicate.mjs";

export function updateScreeningHistory(history = [], programs = []) {
  const entries = history.map((movie) => ({ ...movie }));
  for (const program of programs) {
    const earliest = new Map();
    for (const screening of program?.screenings || []) {
      if (!Number.isFinite(Date.parse(screening.startsAt))) continue;
      const previous = earliest.get(screening.movieId);
      if (!previous || Date.parse(screening.startsAt) < Date.parse(previous)) {
        earliest.set(screening.movieId, screening.startsAt);
      }
    }
    for (const movie of program?.movies || []) {
      const firstScreeningAt = earliest.get(movie.id);
      if (!firstScreeningAt) continue;
      const candidate = { firstScreeningAt };
      for (const field of ["id", "title", "releaseYear", "originalTitle", "imdbId", "tmdbId"]) {
        if (movie[field] != null) candidate[field] = movie[field];
      }
      const existing = entries.find((entry) => entry.id === movie.id || moviesMatch(entry, movie));
      if (existing) {
        const first = Date.parse(existing.firstScreeningAt) < Date.parse(firstScreeningAt)
          ? existing.firstScreeningAt : firstScreeningAt;
        Object.assign(existing, candidate, { firstScreeningAt: first });
      } else entries.push(candidate);
    }
  }
  return entries.sort((a, b) => a.title.localeCompare(b.title, "sk") || a.id.localeCompare(b.id));
}
