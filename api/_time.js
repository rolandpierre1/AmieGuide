/* Calculs d'heures locales -> UTC, sans bibliothèque (fuseaux via Intl). */

function validTz(tz) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/* Décalage (en ms) du fuseau tz à l'instant utcMs : heure locale - heure UTC. */
function tzOffsetMs(utcMs, tz) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const g = {};
  parts.forEach((p) => (g[p.type] = Number(p.value)));
  const asUtc = Date.UTC(g.year, g.month - 1, g.day, g.hour, g.minute, g.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/* "2026-12-15" + "08:30" dans le fuseau tz -> instant UTC (ms). */
function zonedToUtcMs(dateStr, timeStr, tz) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm, 0);
  let utc = guess - tzOffsetMs(guess, tz);
  utc = guess - tzOffsetMs(utc, tz); // second passage : changement d'heure
  return utc;
}

/* Date locale "YYYY-MM-DD" de l'instant utcMs dans tz. */
function localDateOf(utcMs, tz) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(utcMs));
  return p;
}

function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

const weekday = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = dimanche
};

/* Prochaine échéance strictement après afterMs. Retourne un instant UTC (ms) ou null. */
function nextRunMs(rem, afterMs) {
  const tz = rem.tz;
  if (rem.repeat === "once") {
    if (!rem.local_date) return null;
    const t = zonedToUtcMs(rem.local_date, rem.local_time, tz);
    return t > afterMs ? t : null;
  }
  const start = localDateOf(afterMs, tz);
  const wantDay = rem.local_date ? weekday(rem.local_date) : null;
  for (let k = 0; k < 9; k++) {
    const day = addDays(start, k);
    const wd = weekday(day);
    if (rem.repeat === "weekdays" && (wd === 0 || wd === 6)) continue;
    if (rem.repeat === "weekly" && wantDay !== null && wd !== wantDay) continue;
    const t = zonedToUtcMs(day, rem.local_time, tz);
    if (t > afterMs) return t;
  }
  return null;
}

module.exports = { validTz, zonedToUtcMs, localDateOf, nextRunMs, addDays };
