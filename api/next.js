// Vercel serverless function at /api/next
//
// GET /api/next?lat=<lat>&lon=<lon>&dir=<nb|sb>&format=<text|json>
//
// Returns the next MRT Jakarta arrival at the station closest to (lat,lon).
// Default format is plain text, formatted for Apple Watch Shortcuts:
//   "Dukuh Atas BNI · 3 min 45s"  (or just the remaining seconds, cleanly)
// format=json returns a structured object.
//
// Shares DATA, STATION_SCHEDULES and HOLIDAYS with the browser app via
// data.js, schedules.js and holidays.js at the repo root.

const DATA = require("../data.js");
const STATION_SCHEDULES = require("../schedules.js");
const HOLIDAYS = require("../holidays.js");

// --- Time helpers (Asia/Jakarta, UTC+7, no DST) -----------------------------
function jakartaNow() {
  // Current wall-clock in Jakarta, regardless of where the function runs.
  const nowMs = Date.now() + 7 * 60 * 60 * 1000;
  return new Date(nowMs);
}
function minutesOfDay(date) {
  // UTC-based accessors because we already shifted the Date by +7h.
  return date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
}
function ymd(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function isOffPeak(date) {
  const dow = date.getUTCDay();
  if (dow === 0 || dow === 6) return true;
  const list = HOLIDAYS[date.getUTCFullYear()] || [];
  const key = ymd(date);
  return list.some((h) => h.date === key);
}
function hmToMin(hm) {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
}

// --- Geo --------------------------------------------------------------------
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
function nearestStation(lat, lon) {
  let best = null, bestDist = Infinity;
  for (const s of DATA.stations) {
    const d = haversine(lat, lon, s.lat, s.lon);
    if (d < bestDist) { bestDist = d; best = s; }
  }
  return { station: best, distance_m: Math.round(bestDist) };
}

// --- Schedule lookup (mirrors nextArrivalsAtStation in index.html) ----------
function nextArrival(station, direction, date) {
  const dayKey = isOffPeak(date) ? "weekend" : "weekday";
  const now = minutesOfDay(date);

  const perStation = STATION_SCHEDULES[station.id]?.[dayKey]?.[direction];
  if (perStation && perStation.length) {
    for (const hm of perStation) {
      const m = hmToMin(hm);
      if (m >= now) return { arrival_hm: hm, arrival_min: m };
    }
    return null;
  }

  // Terminal fallback (LBB and BHI)
  const offset = direction === "northbound" ? station.offset_nb : station.offset_sb;
  for (const hm of DATA.schedule[dayKey][direction]) {
    const arr = hmToMin(hm) + offset;
    if (arr >= now) {
      const hh = String(Math.floor(arr / 60) % 24).padStart(2, "0");
      const mm = String(arr % 60).padStart(2, "0");
      return { arrival_hm: `${hh}:${mm}`, arrival_min: arr };
    }
  }
  return null;
}

function labelRemaining(remainMin) {
  const totalSec = Math.max(0, Math.round(remainMin * 60));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m === 0) return `${s}s`;
  return `${m} min ${s}s`;
}

// --- Handler ----------------------------------------------------------------
module.exports = (req, res) => {
  const { lat, lon, dir = "nb", format = "text" } = req.query;

  const latN = Number(lat), lonN = Number(lon);
  if (!Number.isFinite(latN) || !Number.isFinite(lonN)) {
    res.status(400).send("missing or invalid lat/lon");
    return;
  }
  const direction = dir === "sb" || dir === "southbound" ? "southbound" : "northbound";

  const { station, distance_m } = nearestStation(latN, lonN);
  if (!station) {
    res.status(500).send("no stations");
    return;
  }

  const date = jakartaNow();
  const nextMs = nextArrival(station, direction, date);

  if (!nextMs) {
    const body = format === "json"
      ? { station: station.name, direction, next: null, message: "no more trains today" }
      : `${station.name} · no more trains`;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", format === "json" ? "application/json" : "text/plain; charset=utf-8");
    res.status(200).send(format === "json" ? JSON.stringify(body) : body);
    return;
  }

  const nowMin = minutesOfDay(date);
  const remainMin = nextMs.arrival_min - nowMin;
  const label = labelRemaining(remainMin);

  res.setHeader("Cache-Control", "no-store");
  if (format === "json") {
    res.setHeader("Content-Type", "application/json");
    res.status(200).send(JSON.stringify({
      station: station.name,
      station_id: station.id,
      direction,
      distance_m,
      next_arrival_hm: nextMs.arrival_hm,
      next_in_seconds: Math.round(remainMin * 60),
      next_in_label: label,
      off_peak: isOffPeak(date)
    }));
  } else {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.status(200).send(`${station.name} · ${label}`);
  }
};
