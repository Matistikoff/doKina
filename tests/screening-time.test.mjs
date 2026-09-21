import test from "node:test";
import assert from "node:assert/strict";
import { compareScreenings, dateKey, timeValue } from "../site/screening-time.js";

test("UTC showtimes display in Bratislava time in summer and winter", () => {
  assert.equal(timeValue("2026-09-21T15:30:00.000Z"), "17:30");
  assert.equal(timeValue("2026-12-21T15:30:00.000Z"), "16:30");
  assert.equal(timeValue("2026-09-21T17:30:00+02:00"), "17:30");
  assert.equal(timeValue("2026-12-21T17:30:00+01:00"), "17:30");
});

test("screenings use the Bratislava calendar day across midnight and year boundaries", () => {
  assert.equal(dateKey("2026-09-21T22:30:00Z"), "2026-09-22");
  assert.equal(timeValue("2026-09-21T22:30:00Z"), "00:30");
  assert.equal(dateKey("2026-12-31T23:30:00Z"), "2027-01-01");
  assert.equal(dateKey("2026-09-21T23:30:00+02:00"), "2026-09-21");
});

test("showtimes follow daylight saving transitions", () => {
  assert.equal(timeValue("2026-03-29T00:30:00Z"), "01:30");
  assert.equal(timeValue("2026-03-29T01:30:00Z"), "03:30");
  assert.equal(timeValue("2026-10-25T00:30:00Z"), "02:30");
  assert.equal(timeValue("2026-10-25T01:30:00Z"), "02:30");
});

test("mixed UTC and offset timestamps sort by actual screening time", () => {
  const later = { startsAt: "2026-09-21T15:30:00Z" };
  const earlier = { startsAt: "2026-09-21T16:30:00+02:00" };
  assert.deepEqual([later, earlier].sort(compareScreenings), [earlier, later]);
  assert.equal(compareScreenings(later, { startsAt: "2026-09-21T17:30:00+02:00" }), 0);
});
