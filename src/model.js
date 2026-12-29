// Pure data helpers: no DOM, no Home Assistant imports, so they can be tested on their own.
export const VERSION = 1;
export const FIXED = ["profile", "config", "notfound"];

// Pages the editor offers to put in the menu. Home Assistant marks its Overview page as
// "not in the sidebar" even while it shows it there, so a page the person hid always counts.
export const canReturn = (p, cfg, done) =>
  !!p.title && !FIXED.includes(p.url_path) && !p.url_path.startsWith("_") && !done.has(p.url_path) && (p.show_in_sidebar !== false || cfg.hidden.includes(p.url_path));
export const HEX = /^#[0-9a-f]{6}$/i;
export const ICON = /^[a-z0-9]+:[a-z0-9_-]+$/i;
const ENTITY = /^[a-z0-9_]+\.[a-z0-9_]+$/;
const MAX_ITEMS = 300;

export const CHOICES = {
  shape: ["rounded", "pill", "square", "tab"],
  fill: ["none", "tint", "solid", "gradient", "glass", "outline"],
  active: ["none", "bar", "glow", "pulse", "shimmer", "flow", "comet"],
  hover: ["none", "slide", "lift", "zoom", "spotlight", "tilt"],
  icon: ["none", "bounce", "spin", "wiggle", "beat", "flip"],
  play: ["point", "always"],
  open: ["none", "slide", "cascade", "flip"],
  back: ["theme", "wash", "gradient", "aurora"],
  motion: ["full", "calm", "off"],
};

export const LOOKS = {
  clean: { name: "Clean", c1: null, c2: null, shape: "rounded", fill: "none", active: "bar", hover: "slide", icon: "none", open: "slide", back: "theme" },
  neon: { name: "Neon", c1: "#00e5ff", c2: "#ff2bd6", shape: "rounded", fill: "outline", active: "comet", hover: "spotlight", icon: "beat", open: "cascade", back: "wash" },
  aurora: { name: "Aurora", c1: "#12a583", c2: "#7c5cff", shape: "pill", fill: "gradient", active: "flow", hover: "lift", icon: "bounce", open: "cascade", back: "aurora" },
  glass: { name: "Glass", c1: "#5aa9ff", c2: "#9ad0ff", shape: "rounded", fill: "glass", active: "shimmer", hover: "lift", icon: "none", open: "slide", back: "gradient" },
  sunset: { name: "Sunset", c1: "#ff7a45", c2: "#e0387f", shape: "tab", fill: "gradient", active: "glow", hover: "slide", icon: "wiggle", open: "flip", back: "wash" },
  candy: { name: "Candy", c1: "#ff6fb5", c2: "#f08a24", shape: "pill", fill: "solid", active: "pulse", hover: "zoom", icon: "bounce", open: "cascade", back: "theme" },
};

export const DEFAULT_STYLE = { ...pick(LOOKS.clean), motion: "full", play: "point", topTabs: true, tintIcons: true, restIcons: true };
export const DEFAULT_OPTS = { accordion: false, startFolded: false, counts: true, search: false, smallTickers: true };

function pick({ name, ...rest }) {
  return rest;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const clone = (o) => JSON.parse(JSON.stringify(o));
export const keyOf = (it) => (it.t === "page" ? `p:${it.path}` : `${it.t[0]}:${it.id}`);

const str = (v, max = 80) => (typeof v === "string" ? v.slice(0, max) : "");
const color = (v) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : null);
const icon = (v) => (typeof v === "string" && ICON.test(v.trim()) ? v.trim() : "");
const entity = (v) => (typeof v === "string" && ENTITY.test(v.trim()) ? v.trim() : "");
const oneOf = (v, list, d) => (list.includes(v) ? v : d);
const paths = (v) => (Array.isArray(v) ? [...new Set(v.filter((p) => typeof p === "string"))].slice(0, MAX_ITEMS) : []);

// A web address or a page of this Home Assistant. Anything else (javascript:, data:...) becomes "".
export function safeUrl(raw) {
  let s = str(raw, 1000).trim();
  if (!s) return "";
  if (s.startsWith("/")) return /^\/[/\\]/.test(s) ? "" : s;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) {
    if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(s)) return "";
    const local = /^(\d{1,3}(\.\d{1,3}){3}|localhost|[^/]+\.(local|lan|home)|[^/]+:\d+)([:/]|$)/i.test(s);
    if (!local && !/^[^/\s]+\.[^/\s]+/.test(s)) return `/${s}`;
    s = `${local ? "http" : "https"}://${s}`;
  }
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

function alertOf(a) {
  if (!a || typeof a !== "object") return null;
  const e = entity(a.entity);
  if (!e) return null;
  return { entity: e, op: oneOf(a.op, ["on", "off", "above", "below"], "on"), value: Number.isFinite(+a.value) ? +a.value : 0, color: color(a.color) || "#ff3b30" };
}

function decor(it) {
  return {
    name: str(it.name),
    icon: icon(it.icon),
    c1: color(it.c1),
    c2: color(it.c2),
    badge: entity(it.badge),
    alert: alertOf(it.alert),
  };
}

function item(it, seen, depth) {
  if (!it || typeof it !== "object") return null;
  let out;
  if (it.t === "page" && typeof it.path === "string" && it.path) out = { t: "page", path: it.path, ...decor(it), views: !!it.views };
  else if (it.t === "link") out = { t: "link", id: str(it.id, 20) || uid(), ...decor(it), url: safeUrl(it.url), newTab: !!it.newTab };
  else if (it.t === "group" && depth === 0)
    out = { t: "group", id: str(it.id, 20) || uid(), ...decor(it), weather: entity(it.weather).startsWith("weather.") ? it.weather.trim() : "", items: [] };
  else return null;
  const k = keyOf(out);
  if (seen.has(k) || seen.size > MAX_ITEMS) return null;
  seen.add(k);
  if (out.t === "group") out.items = (Array.isArray(it.items) ? it.items : []).map((c) => item(c, seen, 1)).filter(Boolean);
  return out;
}

export function normalize(raw) {
  const r = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const seen = new Set();
  const s = r.style || {};
  const style = { c1: color(s.c1), c2: color(s.c2), topTabs: s.topTabs !== false, tintIcons: s.tintIcons !== false, restIcons: s.restIcons !== false };
  for (const [k, list] of Object.entries(CHOICES)) style[k] = oneOf(s[k], list, DEFAULT_STYLE[k]);
  const o = r.opts || {};
  const opts = {};
  for (const [k, d] of Object.entries(DEFAULT_OPTS)) opts[k] = typeof o[k] === "boolean" ? o[k] : d;
  const dash = {};
  for (const [url, d] of Object.entries(r.dash && typeof r.dash === "object" ? r.dash : {})) {
    const taken = new Set();
    const groups = (Array.isArray(d?.groups) ? d.groups : []).slice(0, 40).map((g) => ({
      id: str(g?.id, 20) || uid(),
      ...decor(g || {}),
      weather: entity(g?.weather).startsWith("weather.") ? g.weather.trim() : "",
      views: paths(g?.views).filter((v) => !taken.has(v) && taken.add(v)),
    }));
    const names = {};
    for (const [k, n] of Object.entries(d?.names && typeof d.names === "object" ? d.names : {}).slice(0, 100)) if (str(n)) names[k] = str(n);
    const icons = {};
    for (const [k, n] of Object.entries(d?.icons && typeof d.icons === "object" ? d.icons : {}).slice(0, 100)) if (icon(n)) icons[k] = icon(n);
    if (groups.length || Object.keys(icons).length) dash[url] = { names, icons, mode: oneOf(d.mode, ["row", "menu"], "row"), groups };
  }
  return {
    v: VERSION,
    items: (Array.isArray(r.items) ? r.items : []).map((i) => item(i, seen, 0)).filter(Boolean),
    hidden: paths(r.hidden),
    force: paths(r.force),
    style,
    opts,
    dash,
  };
}

/* ---- phones and tablets ---- */

// An iPad calls itself a Mac, but no Mac has a touch screen.
export const isMobile = ({ userAgent = "", maxTouchPoints = 0 }) =>
  /Android|iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1);

// How high the docked news tickers may be on a phone or tablet: a share of the screen, but always one whole bar.
export const tickerRoom = (wanted, bar, screen, small) => Math.min(wanted, Math.max(bar, Math.round(screen * (small ? 0.1 : 0.5))));

/* ---- arranging ---- */

export function placed(cfg) {
  const out = new Set();
  for (const it of cfg.items) {
    if (it.t === "page") out.add(it.path);
    if (it.t === "group") for (const c of it.items) if (c.t === "page") out.add(c.path);
  }
  return out;
}

export function find(cfg, key) {
  for (const [i, it] of cfg.items.entries()) {
    if (keyOf(it) === key) return { list: cfg.items, i, it, group: null };
    if (it.t === "group") {
      const j = it.items.findIndex((c) => keyOf(c) === key);
      if (j >= 0) return { list: it.items, i: j, it: it.items[j], group: it };
    }
  }
  return null;
}

// where: "before" | "after" | "into" (a group, at its end) | "merge" (two entries become a group)
export function move(cfg, key, target, where) {
  if (key === target) return false;
  const from = find(cfg, key);
  const to = find(cfg, target);
  if (!from || !to) return false;
  const isGroup = from.it.t === "group";
  if (isGroup && (where === "into" || where === "merge" || to.group)) return false;
  if (where === "into" && to.it.t !== "group") return false;
  if (where === "merge" && (to.group || to.it.t === "group")) return false;
  from.list.splice(from.i, 1);
  if (where === "into") {
    to.it.items.push(from.it);
    return true;
  }
  const at = to.list.indexOf(to.it);
  if (where === "merge") {
    const g = newGroup("New group", [to.it, from.it]);
    to.list.splice(at, 1, g);
    return g.id;
  }
  to.list.splice(at + (where === "after" ? 1 : 0), 0, from.it);
  return true;
}

// One step up or down, crossing group borders like a person would expect.
export function nudge(cfg, key, dir) {
  const f = find(cfg, key);
  if (!f) return false;
  const n = f.i + dir;
  if (f.group && (n < 0 || n >= f.list.length)) return move(cfg, key, keyOf(f.group), dir < 0 ? "before" : "after");
  const other = f.list[n];
  if (!other) return false;
  if (f.it.t !== "group" && other.t === "group") {
    if (dir > 0 && other.items.length) return move(cfg, key, keyOf(other.items[0]), "before");
    return move(cfg, key, keyOf(other), "into");
  }
  f.list.splice(f.i, 1);
  f.list.splice(n, 0, f.it);
  return true;
}

export const newGroup = (name, items = [], extra = {}) => ({
  t: "group", id: uid(), name, icon: "mdi:folder-outline", c1: null, c2: null, badge: "", alert: null, weather: "", items, ...extra,
});
export const newPage = (path) => ({ t: "page", path, name: "", icon: "", c1: null, c2: null, badge: "", alert: null, views: false });

const IDEAS = [
  { name: "Weather", icon: "mdi:weather-partly-cloudy", c1: "#38a3f5", c2: "#6d5dfc", re: /weather|\bwx\b|storm|radar|forecast|\brain|wind(y|s|\b)|tempest|lightning/i, weather: true },
  { name: "News", icon: "mdi:newspaper-variant-multiple", c1: "#ec4668", c2: "#ff8a3d", re: /news|ticker|headline|\brss\b/i },
  { name: "Family", icon: "mdi:account-group", c1: "#8b5cf6", c2: "#e056b5", re: /family|calendar|to-?do|shopping|grocer|chore|house ?call|notes|task/i },
  { name: "Cameras", icon: "mdi:cctv", c1: "#ef5350", c2: "#b0368f", re: /camera|cctv|frigate|\bnvr\b|blink|\bring\b|doorbell/i },
  { name: "Climate & energy", icon: "mdi:home-lightning-bolt", c1: "#2eaf6d", c2: "#1aa6a6", re: /energy|power|solar|emporia|thermostat|climate|hvac/i },
  { name: "Media", icon: "mdi:play-box-multiple", c1: "#ab5cf0", c2: "#ff5c93", re: /media|music|spotify|plex|jellyfin|sonos|\btv\b/i },
  { name: "Admin", icon: "mdi:shield-crown", c1: "#f29a2e", c2: "#e0592a", re: /matter|mqtt|media|file editor|terminal|studio code|hacs|logbook|activity|esphome|node-?red|zigbee|z-wave|samba|developer|history/i },
];

// entries: [{key, title}] not yet in a group. Only categories with two or more matches are worth a group.
export function suggest(entries) {
  const used = new Set();
  return IDEAS.map((idea) => {
    const hit = entries.filter((e) => !used.has(e.key) && idea.re.test(e.title));
    if (hit.length < 2) return null;
    hit.forEach((e) => used.add(e.key));
    return { ...idea, keys: hit.map((e) => e.key) };
  }).filter(Boolean);
}

/* ---- color icons ---- */

// "nshome:stove" is a picture from the color library. Anything else ("mdi:stove") is a Home Assistant icon.
const COLOR = /^ns(living|neon|home|weather|emoji|glossy|flat|flag):([a-z0-9-]+)$/;
export function colorFile(name) {
  const m = COLOR.exec(name || "");
  return m && `${m[1]}/${m[2]}`;
}

// The best color icon for a name. The first match wins, so special names come before general ones.
export const COLOR_RULES = [
  [/radar|\bwx ?map|weather ?map/, "nshome:radar"], [/storm|lightning|thunder|hurricane|tornado/, "nsweather:thunderstorms"], [/weather ?station|tempest/, "nshome:weather-station"],
  [/weather|forecast|\bwx\b/, "nsweather:partly-cloudy-day"], [/snow|ski/, "nsweather:snow"], [/\brain/, "nsweather:rain"], [/\bwind(y|s)?\b/, "nsweather:wind"],
  [/ticker/, "nsflat:line-chart"], [/news|headline|\brss\b/, "nshome:news"], [/shopping|grocer/, "nshome:shopping"], [/task|chore|to-?do/, "nshome:task-board"], [/note|memo/, "nshome:notes"],
  [/house ?call|intercom|announce/, "nshome:intercom"], [/calendar|agenda|schedule/, "nsflat:calendar"], [/famil|people|person|kids/, "nsflat:conference-call"], [/mail|package|deliver/, "nshome:mailbox"],
  [/robot|vacuum|roomba/, "nshome:robot-vacuum"], [/door ?bell/, "nshome:doorbell"], [/camera|\bcams?\b|cctv|frigate|\bnvr\b/, "nshome:cctv"], [/alarm|siren|alert/, "nshome:siren"], [/secur/, "nshome:home-security"],
  [/(?<!c)lock/, "nshome:smart-lock"], [/garage/, "nshome:garage"], [/(?<!out)door|entry|hall/, "nshome:front-door"], [/window/, "nshome:window"], [/blind|shade|curtain|cover/, "nshome:blinds"],
  [/thermostat|nest/, "nshome:thermostat"], [/climate|hvac|(?<!t)heat|cool|temperature/, "nshome:home-climate"], [/humid/, "nshome:humidity"], [/fan|ventil/, "nshome:fan"],
  [/solar/, "nshome:solar-panel"], [/generator/, "nshome:generator"], [/\bev\b|charger/, "nshome:ev-charger"], [/energy|power|emporia|electric/, "nshome:home-energy"],
  [/stove|oven|range/, "nshome:stove"], [/fridge|freezer|refriger/, "nshome:fridge"], [/laundry|washer|washing/, "nshome:washer"], [/dryer/, "nshome:dryer"], [/dish/, "nshome:dishwasher"], [/kitchen|cook|recipe/, "nshome:kitchen"],
  [/bath|shower|toilet/, "nshome:bathroom"], [/bed/, "nshome:bed"], [/living|lounge|sofa|\bden\b/, "nshome:sofa"], [/office|desk|study/, "nshome:office"], [/pool|swim/, "nshome:pool"], [/hot ?tub|spa\b|sauna/, "nshome:hot-tub"],
  [/sprinkler|irrigat|lawn/, "nshome:sprinkler"], [/garden|yard|outside|outdoor|patio/, "nshome:outside"], [/leak|flood/, "nshome:water-leak"], [/filter/, "nshome:water-filter"], [/water/, "nshome:faucet"], [/light|lamp/, "nshome:light-bulb"],
  [/christmas|holiday/, "nshome:holiday"], [/\bpets?\b|\bdogs?\b|\bcats?\b/, "nshome:pet"], [/\bcars?\b|vehicle|tesla/, "nshome:car"], [/trash|garbage|recycl/, "nshome:trash"],
  [/music|spotify|sonos|speaker/, "nshome:speaker"], [/\btv\b|televis|plex|jellyfin|movie|theat/, "nshome:television"], [/media/, "nshome:media"], [/voice|assist|alexa|echo/, "nshome:voice-assistant"],
  [/mqtt/, "nshome:mqtt"], [/matter|zigbee|z-?wave|zha|thread|\bhub\b|esphome/, "nshome:hub"], [/terminal|ssh|console/, "nshome:terminal"], [/file|editor|studio code|yaml/, "nshome:file-editor"],
  [/router|network|wi-?fi|unifi|adguard|pi-?hole/, "nshome:router"], [/server|proxmox|\bnas\b|samba|backup/, "nshome:server"], [/developer|tool|node-?red|setting/, "nshome:tools"], [/admin|system/, "nshome:admin"],
  [/hacs|marketplace|store/, "nsflat:shop"], [/history/, "nshome:history"], [/logbook|activity|\blog/, "nshome:logbook"], [/chart|graph|statistic|stock/, "nshome:chart"], [/\bmaps?\b|location/, "nsemoji:world-map"],
  [/phone|mobile/, "nshome:phone-app"], [/overview|dashboard/, "nshome:dashboard"], [/home|house|main/, "nshome:house"],
];
export const colorIcon = (title, other = "nsglossy:apps") => COLOR_RULES.find(([re]) => re.test(title.toLowerCase()))?.[1] || other;

// The same for a moving set: kind is "living" or "neon". An icon someone chose from another set, such as an emoji, stays.
export const MOVING_RULES = [
  [/nursery|\bbaby/, "nursery"], [/\bgym\b|fitness|workout/, "gym"], [/basement|cellar/, "basement"], [/attic|loft/, "attic"], [/dining/, "dining-room"], [/play ?room/, "playroom"], [/game/, "game-controller"], [/closet|wardrobe/, "closet"],
  [/workshop/, "workshop"], [/guest/, "guest-room"], [/balcony/, "balcony"], [/patio|porch|deck/, "patio"], [/driveway/, "driveway"], [/greenhouse/, "greenhouse"], [/garden/, "garden"], [/\bplants?\b/, "plant"], [/recipe/, "recipe"], [/package|deliver/, "package"],
  [/printer/, "printer"], [/batter/, "home-battery"], [/space ?heater/, "space-heater"], [/fire ?(place|pit)|hearth/, "fireplace"], [/radiator|floor heat/, "radiator"], [/hot ?tub|spa\b/, "hot-tub"], [/holiday|christmas/, "holiday"], [/message|chat/, "message"], [/clock|alarm time/, "clock"], [/settings?/, "settings"], [/backup/, "backup"], [/network|unifi/, "network"], [/wi-?fi/, "wi-fi"], [/bluetooth/, "bluetooth"], [/database/, "database"], [/calendar|agenda|schedule/, "calendar"], [/birthday/, "birthday"], [/travel|trip|vacation/, "suitcase"], [/traffic|commute/, "traffic"],
  [/music|spotify/, "music"], [/movie|theat|cinema/, "movie"], [/photo|picture/, "photo"], [/school|homework/, "school"], [/\bwork\b/, "work"], [/medic|pill/, "medicine"], [/\bcats?\b/, "cat"], [/aquarium|fish/, "aquarium"], [/person|people|users/, "users"], [/famil|kids/, "family"],
];
const OTHER_SETS = {
  "nsweather:thunderstorms": "storm-alert", "nsweather:partly-cloudy-day": "cloud", "nsweather:snow": "winter", "nsweather:rain": "umbrella", "nsweather:wind": "wind-turbine", "nsflat:line-chart": "chart", "nsflat:calendar": "calendar",
  "nsflat:conference-call": "family", "nsflat:shop": "shopping", "nsemoji:world-map": "map", "nsglossy:apps": "dashboard", "nsemoji:file-folder": "dashboard", "nsemoji:card-index-dividers": "dashboard", "nsemoji:link": "link",
};
export function movingIcon(kind, title, icon, other) {
  const [, set, name] = COLOR.exec(icon || "") || [];
  if (/^(home|living|neon)$/.test(set)) return `ns${kind}:${name}`;
  if (set) return OTHER_SETS[icon] ? `ns${kind}:${OTHER_SETS[icon]}` : icon;
  const own = MOVING_RULES.find(([re]) => re.test(title.toLowerCase()))?.[1];
  return own ? `ns${kind}:${own}` : movingIcon(kind, "", colorIcon(title, other));
}

export const plainIcon = (name) => IDEAS.find((x) => x.name === name)?.icon || "";

/* ---- dashboard views ---- */

export const viewIcon = (d, v, i) => d?.icons?.[viewKey(v, i)] || v.icon;

export const viewName = (d, v, i) => d?.names?.[viewKey(v, i)] || v.title || pathName(v.path) || `Page ${i + 1}`;
// Tabs that only have an icon still have an address, such as "living-room".
const pathName = (s) => (s && !/^\d+$/.test(s) ? (s[0].toUpperCase() + s.slice(1)).replace(/[-_]+/g, " ") : "");
export const viewKey = (v, i) => v.path || (v.title ? `t:${v.title}` : `#${i}`);
export const viewShown = (v, userId) =>
  !v.subview && v.visible !== false && !(Array.isArray(v.visible) && !v.visible.some((x) => x.user === userId));

/* ---- live values ---- */

const ON = new Set(["on", "open", "opening", "unlocked", "jammed", "problem", "triggered", "playing", "home", "heat", "cool", "detected", "true"]);

export function isAlert(states, a) {
  if (!a) return false;
  const s = states?.[a.entity]?.state;
  if (s === undefined || s === "unavailable" || s === "unknown") return false;
  const n = parseFloat(s);
  if (a.op === "above") return n > a.value;
  if (a.op === "below") return n < a.value;
  const on = ON.has(s) || (Number.isFinite(n) && n > 0);
  return a.op === "off" ? !on : on;
}

// A device that is off or doing nothing. Its moving icon stands still in gray.
export function isResting(states, id) {
  const e = id && states?.[id];
  return !!e?.state && (/^(off|idle|standby|docked|paused)$/.test(e.state) || (Number(e.state) === 0 && e.attributes?.device_class !== "temperature"));
}

// null, {dot:true} or {text}
export function badgeOf(states, id) {
  const e = id && states?.[id];
  if (!e || e.state === "unavailable" || e.state === "unknown") return null;
  const a = e.attributes || {};
  if (id.startsWith("weather.")) return Number.isFinite(a.temperature) ? { text: `${Math.round(a.temperature)}°` } : null;
  if (id.startsWith("climate.") && Number.isFinite(a.current_temperature)) return { text: `${Math.round(a.current_temperature)}°` };
  if (e.state !== "" && Number.isFinite(Number(e.state))) {
    const n = Number(e.state);
    const v = Math.abs(n) >= 100 || Number.isInteger(n) ? Math.round(n) : Math.round(n * 10) / 10;
    const u = a.unit_of_measurement || "";
    return { text: `${v}${/^°/.test(u) ? "°" : u.length <= 3 && u ? (u === "%" ? u : ` ${u}`) : ""}` };
  }
  if (ON.has(e.state)) return { dot: true };
  if (/^(off|closed|locked|not_home|idle|standby|clear|ok)$/.test(e.state)) return null;
  return { text: String(e.state).slice(0, 12) };
}

export function sky(state) {
  return {
    sunny: "sun", "clear-night": "night", partlycloudy: "cloud", cloudy: "cloud", windy: "cloud", "windy-variant": "cloud", fog: "fog",
    rainy: "rain", pouring: "pour", hail: "snow", snowy: "snow", "snowy-rainy": "snow", lightning: "storm", "lightning-rainy": "storm", exceptional: "storm",
  }[state] || "";
}

/* ---- colour ---- */

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => `#${a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
export const mix = (a, b, p) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * p));
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// Text on a filled row, and the fill made just dark enough for it. White wherever the colours allow it.
export function paint(c1, c2 = c1) {
  if (Math.min(contrast("#ffffff", c1), contrast("#ffffff", c2)) < 2.15) return { ink: "#111318", f1: c1, f2: c2 };
  const dim = (c) => {
    for (let p = 0; p < 0.6; p += 0.04) if (contrast("#ffffff", mix(c, "#000000", p)) >= 3.6) return mix(c, "#000000", p);
    return c;
  };
  return { ink: "#ffffff", f1: dim(c1), f2: dim(c2) };
}
// A second colour when only one was chosen: the same colour moved around the wheel.
export function shift(h, deg = 28) {
  const [r, g, b] = rgb(h).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return mix(h, l > 0.5 ? "#000000" : "#ffffff", 0.25);
  const s = d / (1 - Math.abs(2 * l - 1));
  let hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue = (hue * 60 + deg + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((hue / 60) % 2) - 1)), m = l - c / 2;
  const t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(hue / 60)];
  return hex(t.map((v) => (v + m) * 255));
}

// Inline CSS variables for one entry. Everything here is a checked #rrggbb.
export function colorVars(it, parent) {
  const c1 = it?.c1 || parent?.c1;
  if (!c1) return "";
  const c2 = it?.c1 ? it.c2 || shift(it.c1) : parent.c2 || shift(parent.c1);
  const f = paint(c1, c2);
  return `--ss-c1:${c1};--ss-c2:${c2};--ss-f1:${f.f1};--ss-f2:${f.f2};--ss-ink:${f.ink};`;
}
