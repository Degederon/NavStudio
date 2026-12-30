// Collects the color icons into frontend/icons.zip, with a search index inside.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { strToU8, zipSync } from "fflate";
import { colorFile, COLOR_RULES, MOVING_RULES, movingIcon } from "../src/model.js";
import home from "./home.mjs";
import first from "./living-first.mjs";
import more from "./living-more.mjs";
import neon from "./neon.mjs";
import { MAPS, SUBJECTS, WORDS } from "./subjects.mjs";

const need = createRequire(import.meta.url);
const set = (n) => need(`@iconify-json/${n}/icons.json`);
const files = {};
const cats = [];
const words = (...a) => [...new Set(a.flat().join(" ").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean))];

function put(kind, name, body, w, h = w, x = 0, y = 0) {
  if (/<script|\son\w+=|javascript:|<foreignObject|href="(?!#|data:image)/i.test(body)) throw new Error(`Unexpected content in ${kind}/${name}`);
  const side = Math.max(w, h); // always square, so every icon lines up
  const box = [x - (side - w) / 2, y - (side - h) / 2, side, side].join(" ");
  files[`${kind}/${name}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg"${body.includes("xlink:") ? ' xmlns:xlink="http://www.w3.org/1999/xlink"' : ""} viewBox="${box}">${body}</svg>`;
}
const add = (s, kind, from, name, pad = 0) => {
  const i = s.icons[from];
  const w = i.width || s.width || 16, h = i.height || s.height || 16;
  put(kind, name, i.body, w - 2 * pad, h - 2 * pad, (i.left || 0) + pad, (i.top || 0) + pad);
};
// extra: search words that are not already in the name. from: the set an icon comes from, when it is not the group's own
const cat = (id, label, kind, list) => cats.push({ id, label, kind, icons: list.map(([n, k = [], ...from]) => [n, words(k).filter((w) => !n.split("-").includes(w)).slice(0, 14).join(" "), ...from]) });

/* our own, moving */
for (const [kind, label, all] of [["living", "Living (moving)", { ...first, ...more }], ["neon", "Neon (moving)", neon]]) {
  for (const [n, { defs, css, body }] of Object.entries(all)) {
    const draw = (style) => `${style ? `<style>${style}</style>` : ""}<defs>${defs}</defs>${body.replace(/\n\s*/g, "")}`;
    put(kind, n, draw(`${css.replace(/\s+/g, " ")}@media(prefers-reduced-motion:reduce){*{animation:none!important}}`), 70, 70, -3, -3);
    put(kind, `${n}.still`, draw(`${css.replace(/\s+/g, " ").replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, "")}*{animation:none!important}`), 70, 70, -3, -3);
  }
  const list = Object.entries(SUBJECTS).flatMap(([group, names]) => names.split(" ").map((n) => [n, `${home[n]?.[0] || ""} ${WORDS[n] || ""} ${group}`]));
  if (list.length + MAPS.length !== Object.keys(all).length || MAPS.some((n) => !all[n]) || list.some(([n]) => !all[n]) || Object.keys(home).some((n) => !all[n])) throw new Error(`${label}: the subjects and the drawings differ`);
  cat(kind, label, kind, list);
}

/* our own */
for (const [n, [, body]] of Object.entries(home)) put("home", n, body, 48);
cat("home", "Smart home", "home", Object.entries(home).map(([n, [k]]) => [n, k]));

/* moving weather */
const sky = set("meteocons");
const skip = /^(wind-beaufort|time-|celsius|fahrenheit|not-available|smoke-particles|pressure-.*-alt)/;
const still = (s) =>
  s.replace(/<(animate\w*|set)\b[^>]*\/>/g, "").replace(/<(animate\w*|set)\b[^>]*>.*?<\/\1>/g, "").replace(/(\s)opacity="0"/g, '$1opacity="1"');
const weather = Object.keys(sky.icons).filter((n) => n.endsWith("-fill") && !skip.test(n)).map((n) => n.slice(0, -5));
for (const n of weather) {
  add(sky, "weather", `${n}-fill`, n, 32);
  files[`weather/${n}.still.svg`] = still(files[`weather/${n}.svg`]);
}
const main = "clear-day clear-night partly-cloudy-day partly-cloudy-night cloudy rain thunderstorms thunderstorms-rain snow fog wind tornado hurricane lightning-bolt rainbow sunrise sunset thermometer humidity barometer umbrella snowflake".split(" ");
const sunny = (n) => [n, `weather ${/thunder/.test(n) ? "storm lightning" : ""} ${/clear-day|sun/.test(n) ? "sun sunny" : ""}`];
const everyday = main.filter((n) => weather.includes(n));
cat("weather", "Weather (moving)", "weather", [...everyday.map(sunny), ...["living", "neon"].flatMap((k) => MAPS.map((n) => [n, `weather map ${k} ${WORDS[n] || ""}`, k])), ...weather.filter((n) => !main.includes(n)).map(sunny)]);

/* emoji, without the skin tone copies */
const emoji = set("fluent-emoji-flat");
const groups = need("@iconify-json/fluent-emoji-flat/metadata.json").categories;
const byEmoji = need("unicode-emoji-json/data-by-emoji.json");
const keys = need("emojilib");
const known = new Map(Object.entries(byEmoji).map(([ch, v], i) => [v.slug.replace(/_/g, "-"), { i, k: keys[ch] || [] }]));
const LABELS = {
  Objects: ["objects", "Objects"], "Travel & Places": ["places", "Travel and places"], "Animals & Nature": ["nature", "Nature"], "Food & Drink": ["food", "Food"],
  Activities: ["fun", "Fun and sport"], "People & Body": ["people", "People"], "Smileys & Emotion": ["faces", "Faces and hearts"], Symbols: ["symbols", "Symbols"],
};
for (const [group, [id, label]] of Object.entries(LABELS)) {
  const list = [...new Set(groups[group])].filter((n) => emoji.icons[n] && !/(^|-)(light|medium|dark)(-|$)(?!.*blue)/.test(n.replace("medium-volume", "")));
  list.sort((a, b) => (known.get(a)?.i ?? 1e6) - (known.get(b)?.i ?? 1e6));
  for (const n of list) add(emoji, "emoji", n, n);
  cat(id, label, "emoji", list.map((n) => [n, known.get(n)?.k]));
}

/* glossy: one size of each */
const glossy = set("fluent-color");
const best = {};
for (const n of Object.keys(glossy.icons)) {
  const [, name, size] = n.match(/^(.*)-(\d+)$/);
  const rank = (s) => (s === 24 ? 0 : s > 24 ? s : 100 - s);
  if (!best[name] || rank(+size) < rank(best[name])) best[name] = +size;
}
for (const [n, size] of Object.entries(best)) add(glossy, "glossy", `${n}-${size}`, n);
cat("glossy", "Glossy", "glossy", Object.keys(best).map((n) => [n]));

/* flat, without company logos */
const flat = set("flat-color-icons");
const logos = new Set("android-os bbc debian dribbble dvd-logo google icons8-cup ipad iphone kindle linux nook reddit steam stumbleupon vlc wikipedia".split(" "));
const flats = Object.keys(flat.icons).filter((n) => !logos.has(n));
for (const n of flats) add(flat, "flat", n, n);
cat("flat", "Office", "flat", flats.map((n) => [n]));

/* country flags */
const flags = set("circle-flags");
const region = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
const seen = new Set();
const land = [];
for (const code of Object.keys(flags.icons).filter((n) => /^[a-z]{2}$/.test(n))) {
  const name = region.of(code.toUpperCase());
  if (!name || seen.has(name) || new Intl.Locale(`und-${code}`).region !== code.toUpperCase()) continue;
  seen.add(name);
  land.push([code, name.normalize("NFD").replace(/[\u0300-\u036f]/g, "")]);
}
land.sort((a, b) => a[1].localeCompare(b[1]));
for (const [code] of land) add(flags, "flag", code, code);
cat("flags", "Flags", "flag", land.map(([c, n]) => [c, `flag country ${n}`]));

for (const n of [...COLOR_RULES.map((r) => r[1]), ...COLOR_RULES.flatMap(([, n]) => ["living", "neon"].map((k) => movingIcon(k, "", n))), ...MOVING_RULES.map(([, n]) => `nsliving:${n}`), "nsglossy:apps", "nsemoji:file-folder", "nsemoji:link", "nsemoji:card-index-dividers", "nsemoji:artist-palette"])
  if (!files[`${colorFile(n)}.svg`]) throw new Error(`No icon ${n}`);

const count = cats.reduce((n, c) => n + c.icons.length, 0);
files["index.json"] = JSON.stringify({ count, cats });
const zip = zipSync(Object.fromEntries(Object.entries(files).map(([n, s]) => [n, strToU8(s)])), { level: 9, mtime: new Date(2026, 0, 1) });
writeFileSync(new URL("../custom_components/navstudio/frontend/icons.zip", import.meta.url), zip);
console.log(count, "icons,", Math.round(zip.length / 1024), "KB,", cats.map((c) => `${c.label} ${c.icons.length}`).join(", "));
