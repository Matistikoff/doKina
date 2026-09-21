export function countAvailableFavorites(program, favoriteMovieIds, now = Date.now()) {
  const movieIds = new Set((program?.movies || []).map((movie) => movie.id));
  return new Set((program?.screenings || [])
    .filter((screening) => favoriteMovieIds.has(screening.movieId)
      && movieIds.has(screening.movieId)
      && Date.parse(screening.startsAt) > now)
    .map((screening) => screening.movieId)).size;
}
