// Indonesian public holidays + cuti-bersama days that MRT Jakarta treats as
// weekend timetable. Curated from the official SKB (Surat Keputusan Bersama)
// 3 Menteri, published yearly by Kemenag / Kemenaker / Kemenpan-RB.
//
// Schema:  window.HOLIDAYS[YYYY] = [ { date: "YYYY-MM-DD", name: "..." }, ... ]
//
// Both categories are bundled here (per app behavior): Hari Libur Nasional
// AND Cuti Bersama. The name field is for human verification when refreshing
// against the SKB — it isn't used for any logic. Cuti Bersama entries are
// suffixed "(cuti bersama)" so they're distinguishable at a glance.
//
// Refresh cadence: once per year (typically the SKB drops Q3 of the prior
// year). Add the new year's array to the object below, then bump sw.js cache.
//
// 2026 source: SKB 3 Menteri, via
//   https://setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2026

const HOLIDAYS = {
  "2026": [
    { date: "2026-01-01", name: "Tahun Baru 2026 Masehi" },
    { date: "2026-01-16", name: "Isra Mikraj Nabi Muhammad saw." },
    { date: "2026-02-16", name: "Tahun Baru Imlek 2577 Kongzili (cuti bersama)" },
    { date: "2026-02-17", name: "Tahun Baru Imlek 2577 Kongzili" },
    { date: "2026-03-18", name: "Hari Suci Nyepi (cuti bersama)" },
    { date: "2026-03-19", name: "Hari Suci Nyepi (Tahun Baru Saka 1948)" },
    { date: "2026-03-20", name: "Idulfitri 1447 H (cuti bersama)" },
    { date: "2026-03-21", name: "Idulfitri 1447 H" },
    { date: "2026-03-22", name: "Idulfitri 1447 H" },
    { date: "2026-03-23", name: "Idulfitri 1447 H (cuti bersama)" },
    { date: "2026-03-24", name: "Idulfitri 1447 H (cuti bersama)" },
    { date: "2026-04-03", name: "Wafat Yesus Kristus" },
    { date: "2026-04-05", name: "Kebangkitan Yesus Kristus (Paskah)" },
    { date: "2026-05-01", name: "Hari Buruh Internasional" },
    { date: "2026-05-14", name: "Kenaikan Yesus Kristus" },
    { date: "2026-05-15", name: "Kenaikan Yesus Kristus (cuti bersama)" },
    { date: "2026-05-27", name: "Iduladha 1447 H" },
    { date: "2026-05-28", name: "Iduladha 1447 H (cuti bersama)" },
    { date: "2026-05-31", name: "Hari Raya Waisak 2570 BE" },
    { date: "2026-06-01", name: "Hari Lahir Pancasila" },
    { date: "2026-06-16", name: "1 Muharam Tahun Baru Islam 1448 H" },
    { date: "2026-08-17", name: "Proklamasi Kemerdekaan" },
    { date: "2026-08-25", name: "Maulid Nabi Muhammad saw." },
    { date: "2026-12-24", name: "Kelahiran Yesus Kristus (cuti bersama)" },
    { date: "2026-12-25", name: "Kelahiran Yesus Kristus" }
  ]
};

if (typeof window !== "undefined") window.HOLIDAYS = HOLIDAYS;
if (typeof module !== "undefined" && module.exports) module.exports = HOLIDAYS;
