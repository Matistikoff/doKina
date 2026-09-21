import assert from "node:assert/strict";
import test from "node:test";
import { countAvailableFavorites } from "../site/favorites.js";

test("favorites count only distinct available films with future screenings", () => {
  const favorites = new Set(["expired", "active", "missing", "starting-now", "removed"]);
  const program = {
    movies: ["expired", "active", "starting-now", "other"].map((id) => ({ id })),
    screenings: [
      { movieId: "expired", startsAt: "2026-09-21T17:00:00+02:00" },
      { movieId: "starting-now", startsAt: "2026-09-21T18:00:00+02:00" },
      { movieId: "active", startsAt: "2026-09-21T19:00:00+02:00" },
      { movieId: "active", startsAt: "2026-09-22T19:00:00+02:00" },
      { movieId: "other", startsAt: "2026-09-21T19:00:00+02:00" },
      { movieId: "removed", startsAt: "2026-09-21T19:00:00+02:00" },
    ],
  };
  assert.equal(countAvailableFavorites(program, favorites, Date.parse("2026-09-21T16:00:00Z")), 1);
  assert.equal(countAvailableFavorites(program, favorites, Date.parse("2026-09-22T17:00:00Z")), 0);
  assert.equal(favorites.size, 5);

  program.movies.push({ id: "missing" });
  program.screenings.push({ movieId: "missing", startsAt: "2026-09-23T19:00:00+02:00" });
  assert.equal(countAvailableFavorites(program, favorites, Date.parse("2026-09-22T17:00:00Z")), 1);
});

test("favorites count is zero before loading or without screenings", () => {
  const favorites = new Set(["saved"]);
  assert.equal(countAvailableFavorites(null, favorites), 0);
  assert.equal(countAvailableFavorites({ movies: [{ id: "saved" }], screenings: [] }, favorites), 0);
});
