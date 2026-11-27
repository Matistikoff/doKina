import assert from "node:assert/strict";
import test from "node:test";
import { updateScreeningHistory } from "../scraper/screening-history.mjs";
import { pastMovies } from "../site/history.js";

const movie = { id: "a", title: "Film A", releaseYear: "2020", imdbId: "tt12345" };
const program = (movies, screenings) => ({ movies, screenings });
const screening = (movieId, startsAt) => ({ movieId, startsAt });

test("history keeps disappeared films and deduplicates repeat screenings", () => {
  const first = updateScreeningHistory([], [program([movie], [
    screening("a", "2026-09-05T20:00:00+02:00"), screening("a", "2026-09-06T20:00:00+02:00"),
  ])]);
  const next = updateScreeningHistory(first, [program([{ ...movie, id: "b" }], [screening("b", "2026-10-01T20:00:00+02:00")])]);
  assert.equal(next.length, 1);
  assert.equal(next[0].firstScreeningAt, "2026-09-05T20:00:00+02:00");
  assert.deepEqual(updateScreeningHistory(next, [program([], [])]), next);
  assert.equal(first[0].id, "a");
});

test("history excludes unscreened movies and only displays dates that have passed", () => {
  const entries = updateScreeningHistory([], [program([movie, { id: "z", title: "Život" }, { id: "x", title: "Unscheduled" }], [
    screening("a", "2026-12-01T20:00:00+01:00"), screening("z", "2026-11-01T20:00:00+01:00"),
  ])]);
  assert.equal(entries.length, 2);
  assert.deepEqual(pastMovies(entries, Date.parse("2026-11-27T00:00:00Z")).map(x => x.title), ["Život"]);
  assert.deepEqual(pastMovies(entries, Date.parse("2027-01-01T00:00:00Z")).map(x => x.title), ["Film A", "Život"]);
});

test("text history shows identical titles only once across source spellings", () => {
  const entries = [
    { title: "Film A", firstScreeningAt: "2026-09-01T18:00:00Z" },
    { title: "FILM A", firstScreeningAt: "2026-09-02T18:00:00Z" },
  ];
  assert.equal(pastMovies(entries, Date.parse("2026-11-27T00:00:00Z")).length, 1);
});
