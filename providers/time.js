.pragma library
.import "../lib/tzcities.js" as Tz
.import "../lib/i18n.js" as I18n

// Time zones and date maths.
//
// Zone offsets come from ctx.zones = { "Asia/Tokyo": { offset: 540, abbr: "JST" } },
// probed with `date` by CommandBar.qml — V4's Intl/timeZone support is too thin
// to trust for DST. Offsets are "right now", which is what these queries mean.
//
//   time · time in tokyo · tokyo time · 3pm lkt to pst · 15:30 in london
//   days until dec 25 · today + 45 days · 2026-01-01 to 2026-09-23 · next friday

var DAY_MS = 86400000
var WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
var PT_WEEKDAYS = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"]
var MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
var PT_MONTHS = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]

var PT_CITIES = {
  "toquio": "Asia/Tokyo",
  "londres": "Europe/London",
  "nova iorque": "America/New_York",
  "nova york": "America/New_York",
  "sao paulo": "America/Sao_Paulo",
  "lisboa": "Europe/Lisbon",
  "paris": "Europe/Paris",
  "berlim": "Europe/Berlin",
  "roma": "Europe/Rome",
  "madri": "Europe/Madrid",
  "pequim": "Asia/Shanghai",
  "seul": "Asia/Seoul",
  "moscou": "Europe/Moscow",
  "sidney": "Australia/Sydney",
  "cidade do mexico": "America/Mexico_City",
  "fortaleza": "America/Fortaleza",
  "brasilia": "America/Sao_Paulo",
  "rio de janeiro": "America/Sao_Paulo",
  "buenos aires": "America/Argentina/Buenos_Aires"
}

function pad(n) { return (n < 10 ? "0" : "") + n }

// ---------------------------------------------------------------- zones

function resolveZone(name, ctx) {
  var key = I18n.fold(name).trim()
  if (!key) return null
  if (key === "here" || key === "local" || key === "home" || key === "aqui") return homeZone(ctx)
  if (PT_CITIES[key]) return PT_CITIES[key]
  if (Tz.CITIES[key]) return Tz.CITIES[key]
  for (var z in ctx.zones) {
    if (z.toLowerCase() === key) return z
    var city = z.split("/").pop().replace(/_/g, " ").toLowerCase()
    if (city === key) return z
  }
  return null
}

// Your zone: "home" in the config, else the system's own time zone.
function homeZone(ctx) {
  return (ctx.settings && ctx.settings.home) || ctx.localZone || "UTC"
}

function zoneLabel(zone) {
  if (zone === "UTC") return "UTC"
  return zone.split("/").pop().replace(/_/g, " ")
}

// A Date whose UTC fields read as wall-clock time in `zone`.
function wall(utcMs, zone, ctx) {
  return new Date(utcMs + ctx.zones[zone].offset * 60000)
}

function clock(d, ctx) {
  var h = d.getUTCHours(), m = d.getUTCMinutes()
  if (ctx.settings && ctx.settings.clock24 === false) {
    var suffix = h < 12 ? "am" : "pm"
    h = h % 12 || 12
    return h + ":" + pad(m) + " " + suffix
  }
  return pad(h) + ":" + pad(m)
}

function wallDay(d) { return Math.floor(d.getTime() / DAY_MS) }

function dayShift(targetWall, refWall, ctx) {
  var diff = wallDay(targetWall) - wallDay(refWall)
  if (diff === 0) return ""
  if (diff === 1) return ctx.t("timeDayPlus1")
  if (diff === -1) return ctx.t("timeDayMinus1")
  return ctx.t("timeDaysShift", { sign: diff > 0 ? "+" : "−", n: Math.abs(diff) })
}

function offsetText(minutes) {
  var sign = minutes < 0 ? "−" : "+"
  var abs = Math.abs(minutes)
  return "UTC" + sign + Math.floor(abs / 60) + (abs % 60 ? ":" + pad(abs % 60) : "")
}

function zoneRow(zone, utcMs, ctx, score) {
  var lang = ctx.lang || "en"
  var wd = I18n.wdShort(lang), mon = I18n.monShort(lang)
  var w = wall(utcMs, zone, ctx)
  var home = homeZone(ctx)
  var shift = ctx.zones[home] ? dayShift(w, wall(utcMs, home, ctx), ctx) : ""
  var info = ctx.zones[zone]
  return {
    title: clock(w, ctx) + " " + zoneLabel(zone) + shift,
    subtitle: wd[w.getUTCDay()] + ", " + w.getUTCDate() + " " + mon[w.getUTCMonth()]
      + " · " + (info.abbr && !/^[+-]/.test(info.abbr) ? info.abbr + " · " : "") + offsetText(info.offset),
    score: score,
    copy: clock(w, ctx)
  }
}

function pending(ctx) {
  return [{ title: ctx.t("timeLookingUp"), subtitle: ctx.t("timeName"), score: 30, copy: "" }]
}

function matchZones(q, ctx) {
  var nowMs = ctx.now().getTime()
  var ready = ctx.zones && Object.keys(ctx.zones).length > 0

  if (/^(time|now|clock|times|hora|horas|agora|relogio)$/.test(q)) {
    if (!ready) return pending(ctx)
    var zones = [homeZone(ctx)].concat((ctx.settings && ctx.settings.zones) || [])
    var rows = []
    for (var i = 0; i < zones.length; i++) {
      if (ctx.zones[zones[i]] && (i === 0 || zones[i] !== zones[0])) rows.push(zoneRow(zones[i], nowMs, ctx, 85 - i))
    }
    return rows
  }

  var m = q.match(/^(?:time|clock|now)\s+(?:in|at)\s+(.+)$/)
    || q.match(/^what(?:'s| is)? (?:the )?time(?: is it)? in\s+(.+?)\??$/)
    || q.match(/^(.+?)\s+time$/)
    || q.match(/^(?:hora|horas|horario|relogio|agora)\s+(?:em|na|no|de)\s+(.+?)\??$/)
    || q.match(/^que horas (?:sao|e)\s+(?:em|na|no)\s+(.+?)\??$/)
  if (m) {
    var zone = resolveZone(m[1], ctx)
    if (!zone) return []
    if (!ready || !ctx.zones[zone]) return pending(ctx)
    return [zoneRow(zone, nowMs, ctx, 88)]
  }

  // "3pm lkt to pst", "15:30 in london", "9am to tokyo", "15h em londres"
  m = q.match(/^(\d{1,2})(?:[:.](\d{2})|h(\d{2})?)?\s*(am|pm)?(?:\s+(.+?))?\s+(?:to|in|para|em|->|=>)\s+(.+)$/)
  if (m && (m[2] || m[3] || m[4] || m[5] || /h/.test(q))) {
    var h = parseInt(m[1], 10), min = m[2] ? parseInt(m[2], 10) : (m[3] ? parseInt(m[3], 10) : 0)
    if (m[4]) {
      if (h < 1 || h > 12) return []
      h = (h % 12) + (m[4] === "pm" ? 12 : 0)
    }
    if (h > 23 || min > 59) return []
    var from = m[5] ? resolveZone(m[5], ctx) : homeZone(ctx)
    var to = resolveZone(m[6], ctx)
    if (!from || !to) return []
    if (!ready || !ctx.zones[from] || !ctx.zones[to]) return pending(ctx)

    // Today's date as seen in the source zone, at the requested wall time.
    var srcToday = wall(nowMs, from, ctx)
    var srcWallMs = Date.UTC(srcToday.getUTCFullYear(), srcToday.getUTCMonth(), srcToday.getUTCDate(), h, min)
    var utcMs = srcWallMs - ctx.zones[from].offset * 60000
    var srcWall = new Date(srcWallMs)
    var dst = wall(utcMs, to, ctx)
    return [{
      title: clock(dst, ctx) + " " + zoneLabel(to) + dayShift(dst, srcWall, ctx),
      subtitle: clock(srcWall, ctx) + " " + zoneLabel(from) + " (" + offsetText(ctx.zones[from].offset) + ") → "
        + zoneLabel(to) + " (" + offsetText(ctx.zones[to].offset) + ")",
      score: 92,
      copy: clock(dst, ctx)
    }]
  }
  return null
}

// ---------------------------------------------------------------- dates

function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()) }

function monthIndex(word) {
  var w = I18n.fold(word)
  if (w.length < 3) return -1
  var i = MONTHS.indexOf(w.slice(0, 3))
  if (i !== -1) {
    // "march" and "mar" are fine, "marble" is not.
    var full = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"][i]
    if (full.indexOf(w) === 0 || (i === 8 && w === "sept")) return i
  }
  for (var j = 0; j < PT_MONTHS.length; j++) {
    if (PT_MONTHS[j].indexOf(w) === 0) return j
  }
  return -1
}

function weekdayIndex(word) {
  var w = I18n.fold(word).replace(/-feira$/, "")
  var wd = WEEKDAYS.indexOf(w)
  if (wd === -1) wd = WEEKDAYS.map(function(d) { return d.slice(0, 3) }).indexOf(w)
  if (wd === -1) wd = PT_WEEKDAYS.indexOf(w)
  if (wd === -1) wd = PT_WEEKDAYS.map(function(d) { return d.slice(0, 3) }).indexOf(w)
  return wd
}

// Returns { date, hadYear } or null.
function parseDate(s, today) {
  var t = I18n.fold(s).trim().replace(/\s+/g, " ")
  if (t === "today" || t === "now" || t === "hoje" || t === "agora") return { date: today, hadYear: true }
  if (t === "tomorrow" || t === "amanha") return { date: addDays(today, 1), hadYear: true }
  if (t === "yesterday" || t === "ontem") return { date: addDays(today, -1), hadYear: true }
  if (t === "christmas" || t === "xmas" || t === "natal") return { date: new Date(today.getFullYear(), 11, 25), hadYear: false }
  if (t === "new year" || t === "new years" || t === "new year's" || t === "ano novo") return { date: new Date(today.getFullYear(), 0, 1), hadYear: false }

  var m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (m) return validDate(+m[1], +m[2] - 1, +m[3], true)

  m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (m) return validDate(+m[3], +m[2] - 1, +m[1], true)

  m = t.match(/^([a-z]+)\.? (\d{1,2})(?:st|nd|rd|th)?(?:,? (\d{4}))?$/)
  if (m && monthIndex(m[1]) !== -1) return validDate(m[3] ? +m[3] : today.getFullYear(), monthIndex(m[1]), +m[2], !!m[3])

  m = t.match(/^(\d{1,2})(?:st|nd|rd|th)? (?:de )?([a-z]+)\.?(?:,? (?:de )?(\d{4}))?$/)
  if (m && monthIndex(m[2]) !== -1) return validDate(m[3] ? +m[3] : today.getFullYear(), monthIndex(m[2]), +m[1], !!m[3])

  m = t.match(/^(next|this|last|coming|proxima|proximo|esta|este|passada|passado)? ?([a-z-]+)$/)
  if (m) {
    var wd = weekdayIndex(m[2])
    if (wd !== -1) {
      var diff = (wd - today.getDay() + 7) % 7
      if (m[1] === "last" || m[1] === "passada" || m[1] === "passado") diff = diff === 0 ? -7 : diff - 7
      else if ((m[1] === "next" || m[1] === "proxima" || m[1] === "proximo") && diff === 0) diff = 7
      return { date: addDays(today, diff), hadYear: true }
    }
  }
  return null
}

function validDate(y, mo, d, hadYear) {
  var date = new Date(y, mo, d)
  if (date.getMonth() !== mo || date.getDate() !== d) return null
  return { date: date, hadYear: hadYear }
}

function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n) }

function addUnits(d, n, unit) {
  var u = I18n.fold(unit)
  if (/^(d|days?|dias?)$/.test(u)) return addDays(d, n)
  if (/^(w|wks?|weeks?|sem|semanas?)$/.test(u)) return addDays(d, n * 7)
  if (/^(m|mos?|months?|mes|meses)$/.test(u)) return new Date(d.getFullYear(), d.getMonth() + n, d.getDate())
  if (/^(y|yrs?|years?|anos?)$/.test(u)) return new Date(d.getFullYear() + n, d.getMonth(), d.getDate())
  return null
}

function daysBetween(a, b) { return Math.round((midnight(b) - midnight(a)) / DAY_MS) }

function formatDate(d, lang) {
  var wd = I18n.wdShort(lang || "en"), mon = I18n.monShort(lang || "en")
  return wd[d.getDay()] + ", " + d.getDate() + " " + mon[d.getMonth()] + " " + d.getFullYear()
}

function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) }

function relative(days, ctx) {
  if (days === 0) return ctx.t("timeToday")
  if (days === 1) return ctx.t("timeTomorrow")
  if (days === -1) return ctx.t("timeYesterday")
  var n = Math.abs(days)
  var text = ctx.t("timeDaysWord", { n: n })
  if (n >= 14) text += " (" + Math.floor(n / 7) + ctx.t("timeWeekShort") + (n % 7 ? " " + (n % 7) + ctx.t("timeDayShort") : "") + ")"
  return days > 0 ? ctx.t("timeInText", { text: text }) : ctx.t("timeAgoText", { text: text })
}

function dateRow(date, today, score, ctx, note) {
  return {
    title: formatDate(date, ctx.lang),
    subtitle: relative(daysBetween(today, date), ctx) + (note ? " · " + note : ""),
    score: score,
    copy: isoDate(date)
  }
}

function countRow(days, a, b, score, ctx) {
  var n = Math.abs(days)
  var label = n === 1 ? ctx.t("timeDaySingle", { n: n }) : ctx.t("timeDaysWord", { n: n })
  var weeks = n >= 14 ? " (" + Math.floor(n / 7) + ctx.t("timeWeekShort") + (n % 7 ? " " + (n % 7) + ctx.t("timeDayShort") : "") + ")" : ""
  return {
    title: label + weeks,
    subtitle: formatDate(a, ctx.lang) + " → " + formatDate(b, ctx.lang),
    score: score,
    copy: String(n)
  }
}

function matchDates(q, ctx) {
  var today = midnight(ctx.now())
  var m

  // "days until dec 25", "until christmas", "dias ate natal"
  m = q.match(/^(?:how many |quantos )?(?:days? |dias? )?(?:until|till|til|to|before|ate) (.+?)\??$/)
  if (m) {
    var target = parseDate(m[1], today)
    if (target) {
      var d = target.date
      if (!target.hadYear && d < today) d = new Date(d.getFullYear() + 1, d.getMonth(), d.getDate())
      return [countRow(daysBetween(today, d), today, d, 90, ctx)]
    }
  }

  // "days since jan 1", "dias desde 1 de jan"
  m = q.match(/^(?:how many |quantos )?(?:days? |dias? )?(?:since|desde) (.+?)\??$/)
  if (m) {
    var since = parseDate(m[1], today)
    if (since) return [countRow(daysBetween(since.date, today), since.date, today, 90, ctx)]
  }

  // "today + 45 days", "hoje + 45 dias", "dec 25 - 2 weeks"
  m = q.match(/^(.+?) ?([+-]) ?(\d+) ?([a-z]+)$/)
  if (m) {
    var base = parseDate(m[1], today)
    var shifted = base && addUnits(base.date, (m[2] === "-" ? -1 : 1) * parseInt(m[3], 10), m[4])
    if (shifted) return [dateRow(shifted, today, 90, ctx)]
  }

  // "in 3 weeks", "em 3 semanas", "daqui a 3 semanas", "10 dias atras"
  m = q.match(/^(?:in|em|daqui a) (\d+) ?([a-z]+)$/) || q.match(/^(\d+) ?([a-z]+) (?:from now|from today|later)$/)
  if (m) {
    var ahead = addUnits(today, parseInt(m[1], 10), m[2])
    if (ahead) return [dateRow(ahead, today, 88, ctx)]
  }
  m = q.match(/^(\d+) ?([a-z]+) (?:ago|atras)$/) || q.match(/^ha (\d+) ?([a-z]+)$/)
  if (m) {
    var back = addUnits(today, -parseInt(m[1], 10), m[2])
    if (back) return [dateRow(back, today, 88, ctx)]
  }

  // "2026-01-01 to 2026-09-23", "de 01/01/2026 ate 23/09/2026"
  m = q.match(/^(?:days? |dias? )?(?:between |from |entre |de )?(.+?) (?:to|and|until|ate|a|e|-|–) (.+)$/)
  if (m) {
    var a = parseDate(m[1], today), b = parseDate(m[2], today)
    if (a && b) return [countRow(daysBetween(a.date, b.date), a.date, b.date, 88, ctx)]
  }

  // A bare date: "dec 25", "next friday", "natal", "proxima sexta"
  var bare = parseDate(q, today)
  if (bare && q !== "now" && q !== "agora") return [dateRow(bare.date, today, 70, ctx)]
  return []
}

var provider = {
  id: "time",
  name: "Time",
  nameKey: "timeName",
  icon: "󰥔",
  commands: function(ctx) {
    var pt = ctx.lang === "pt-BR"
    return [
      { title: ctx.t("timeCmdClockTitle"), keywords: ctx.t("timeCmdClockKw"), text: ctx.t("timeCmdClockText"), complete: pt ? "hora" : "time" },
      { title: ctx.t("timeCmdConvertTitle"), keywords: ctx.t("timeCmdConvertKw"), text: pt ? "15h para toquio" : "3pm lkt to pst", complete: pt ? "15h para toquio" : "3pm to tokyo", select: true },
      { title: ctx.t("timeCmdDateTitle"), keywords: ctx.t("timeCmdDateKw"), text: ctx.t("timeCmdDateText"), complete: pt ? "dias ate natal" : "days until dec 25", select: true }
    ]
  },
  help: function(ctx) {
    var pt = ctx.lang === "pt-BR"
    return [
      { id: "time", title: ctx.t("timeHelpZonesTitle"), about: ctx.t("timeHelpZonesAbout"),
        examples: pt ? ["hora", "hora em toquio", "15h para nova york"] : ["time", "time in tokyo", "3pm to new york"] },
      { id: "dates", title: ctx.t("timeHelpDatesTitle"), icon: "󰃭", about: ctx.t("timeHelpDatesAbout"),
        examples: pt ? ["dias ate natal", "hoje + 45 dias", "proxima sexta"] : ["days until dec 25", "today + 45 days", "next friday"] }
    ]
  },
  match: function(query, ctx) {
    var q = I18n.fold(query).trim().replace(/\s+/g, " ")
    var zoneRows = matchZones(q, ctx)
    if (zoneRows !== null) return zoneRows
    return matchDates(q, ctx)
  }
}
