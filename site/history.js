export function pastMovies(movies, now = Date.now()) {
  const titles = new Map();
  for (const movie of movies) {
    if (!(Date.parse(movie.firstScreeningAt) < now)) continue;
    const key = movie.title.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sk");
    if (!titles.has(key)) titles.set(key, movie);
  }
  return [...titles.values()].sort((a, b) => a.title.localeCompare(b.title, "sk"));
}
