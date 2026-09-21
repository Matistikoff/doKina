const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Bratislava",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("sk-SK", {
  timeZone: "Europe/Bratislava",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function dateKey(value) {
  const parts = Object.fromEntries(dateFormatter.formatToParts(new Date(value))
    .map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function timeValue(value) {
  return timeFormatter.format(new Date(value));
}

export function compareScreenings(a, b) {
  return Date.parse(a.startsAt) - Date.parse(b.startsAt);
}
