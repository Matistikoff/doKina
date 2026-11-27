import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import * as cheerio from "cheerio";
import { parseNovaCvernovka, parseNovaCvernovkaDetails } from "../scraper/sources/nova-cvernovka.mjs";

const fixture = () => readFile(new URL("./fixtures/nova-cvernovka-svelte.html", import.meta.url), "utf8");

async function filmFixture(change = () => {}) {
  const $ = cheerio.load(await fixture());
  const script = $('script[type="application/ld+json"]');
  const data = JSON.parse(script.text());
  const event = data["@graph"][0];
  event.name = "Kino pod Palmou | Parazit (Bong Joon-ho, 2019)";
  event.startDate = "2026-12-01T20:30:00+01:00";
  $("article").first().find("span").first().text("#film");
  change(event, $);
  script.text(JSON.stringify(data));
  return $.html();
}

test("accepts the new Cvernovka programme with only concerts and workshops", async () => {
  assert.deepEqual(parseNovaCvernovka(await fixture()), { movies: [], screenings: [] });
});

test("matches film tags to structured events and keeps full dates and booking metadata", async () => {
  const html = await filmFixture();
  const result = parseNovaCvernovka(html);
  assert.equal(result.movies.length, 1);
  assert.equal(result.screenings.length, 1);
  assert.equal(result.movies[0].title, "Parazit");
  assert.equal(result.movies[0].releaseYear, "2019");
  assert.equal(result.screenings[0].startsAt, "2026-12-01T20:30:00+01:00");
  assert.equal(result.screenings[0].bookingUrl, "https://tickets.example/event");
  assert.equal(result.screenings[0].auditorium, "Telocvičňa, Nová Cvernovka");
  const summer = parseNovaCvernovka(await filmFixture((event) => {
    event.startDate = "2027-07-01T20:30:00+02:00";
    event.name = "Parazit";
  }));
  assert.equal(summer.screenings[0].startsAt, "2027-07-01T20:30:00+02:00");
  assert.equal(summer.screenings[0].id, result.screenings[0].id);
});

test("ignores cancelled films and rejects malformed film dates", async () => {
  assert.deepEqual(parseNovaCvernovka(await filmFixture((event) => {
    event.eventStatus = "https://schema.org/EventCancelled";
  })), { movies: [], screenings: [] });
  const html = await filmFixture((event) => { delete event.startDate; });
  assert.throws(() => parseNovaCvernovka(html), /valid title or start date/u);
});

test("reads new detail metadata from the main content and JSON-LD", async () => {
  const $ = cheerio.load(await filmFixture());
  const script = $('script[type="application/ld+json"]');
  script.text(JSON.stringify(JSON.parse(script.text())["@graph"][0]));
  $("main").html("<div>Južná Kórea | 2019 | 132 min. Film v anglickom znení s českými titulkami.</div>");
  const details = parseNovaCvernovkaDetails($.html());
  assert.equal(details.releaseYear, "2019");
  assert.equal(details.durationMinutes, 132);
  assert.equal(details.bookingUrl, "https://tickets.example/event");
  assert.equal(details.auditorium, "Telocvičňa, Nová Cvernovka");
  assert.deepEqual(details.languages.original, ["en"]);
  assert.deepEqual(details.languages.subtitles, ["cs"]);
});
