import test from "node:test";
import assert from "node:assert/strict";
import * as m from "../src/model.js";
const page = m.newPage;
test("addresses", () => {
  for (const bad of ["javascript:alert(1)", "data:text/html,x", "//evil.example", "/\\evil", " JavaScript:x"]) assert.equal(m.safeUrl(bad), "");
  assert.equal(m.safeUrl("192.168.1.5:8080/a"), "http://192.168.1.5:8080/a");
  assert.equal(m.safeUrl("nas.local"), "http://nas.local/");
  assert.equal(m.safeUrl("example.com/x"), "https://example.com/x");
  assert.equal(m.safeUrl("/config/automation"), "/config/automation");
  assert.equal(m.safeUrl("energy"), "/energy");
});
test("bad data becomes a safe layout", () => {
  for (const x of [null, 5, [], "x", { items: 5, dash: [], style: null }]) assert.deepEqual(m.normalize(x).items, []);
  const c = m.normalize({ items: [{ t: "group", id: "a", c1: "red;}", items: [page("x"), page("x"), { t: "group", items: [] }] }, page("x")], style: { shape: "zzz" } });
  assert.equal(c.items.length, 1);
  assert.equal(c.items[0].items.length, 1);
  assert.equal(c.items[0].c1, null);
  assert.equal(c.style.shape, "rounded");
  assert.deepEqual(m.normalize(c), c);
});
test("moving never loses or copies an entry", () => {
  const cfg = m.normalize({ items: [page("a"), page("b"), m.newGroup("G", [page("c"), page("d")]), page("e")] });
  const all = () => [...m.placed(cfg)].sort().join("");
  const keys = () => cfg.items.flatMap((i) => [m.keyOf(i), ...(i.items || []).map(m.keyOf)]);
  let seed = 7;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let i = 0; i < 5000; i++) {
    const k = keys();
    if (rnd(2)) m.move(cfg, k[rnd(k.length)], k[rnd(k.length)], ["before", "after", "into", "merge"][rnd(4)]);
    else m.nudge(cfg, k[rnd(k.length)], rnd(2) ? 1 : -1);
    assert.equal(all(), "abcde");
    assert.equal(new Set(keys()).size, keys().length);
  }
});
test("a typical menu sorts itself", () => {
  const t = ["Home", "Daily News", "Shared Notes", "Chore List", "Forecast", "Storm Radar", "WX Maps", "Activity", "History", "Calendar", "File editor", "Stock Ticker", "Matter Hub", "Media", "MQTT Explorer", "Terminal", "To-do lists"];
  const got = Object.fromEntries(m.suggest(t.map((x) => ({ key: x, title: x }))).map((g) => [g.name, g.keys]));
  assert.deepEqual(got, {
    Weather: ["Forecast", "Storm Radar", "WX Maps"], News: ["Daily News", "Stock Ticker"],
    Family: ["Shared Notes", "Chore List", "Calendar", "To-do lists"],
    Admin: ["Activity", "History", "File editor", "Matter Hub", "Media", "MQTT Explorer", "Terminal"],
  });
});
test("live values", () => {
  const s = { "weather.h": { state: "rainy", attributes: { temperature: 74.6 } }, "input_boolean.s": { state: "on" }, "sensor.p": { state: "41.26", attributes: { unit_of_measurement: "W" } }, "lock.a": { state: "locked" }, "sensor.u": { state: "unavailable" } };
  assert.deepEqual(m.badgeOf(s, "weather.h"), { text: "75°" });
  assert.deepEqual(m.badgeOf(s, "sensor.p"), { text: "41.3 W" });
  assert.deepEqual(m.badgeOf(s, "input_boolean.s"), { dot: true });
  assert.equal(m.badgeOf(s, "lock.a"), null);
  assert.equal(m.isAlert(s, { entity: "input_boolean.s", op: "on" }), true);
  assert.equal(m.isAlert(s, { entity: "sensor.p", op: "above", value: 30 }), true);
  assert.equal(m.isAlert(s, { entity: "sensor.u", op: "off" }), false);
});
test("text stays readable on filled rows", () => {
  for (let i = 0; i < 4096; i += 3) {
    const c = `#${[i >> 8, (i >> 4) & 15, i & 15].map((x) => x.toString(16).repeat(2)).join("")}`;
    const p = m.paint(c, m.shift(c));
    assert.ok(m.contrast(p.ink, p.f1) >= 3 && m.contrast(p.ink, p.f2) >= 3, `${c} ${JSON.stringify(p)}`);
  }
});
test("color icons", () => {
  assert.equal(m.colorFile("nshome:stove"), "home/stove");
  for (const x of ["mdi:stove", "", null, "nshome:../x", "nsother:a"]) assert.equal(m.colorFile(x), null);
  assert.equal(m.colorIcon("Stove"), "nshome:stove");
  assert.equal(m.colorIcon("MQTT Explorer"), "nshome:mqtt");
  assert.equal(m.colorIcon("Something else"), "nsglossy:apps");
  // A short word inside a longer one is not a match.
  for (const [name, icon] of [["Garden", "outside"], ["Den", "sofa"], ["Outdoor", "outside"], ["Front door", "front-door"], ["Theater", "television"], ["Heating", "home-climate"], ["Door lock", "smart-lock"]]) assert.equal(m.colorIcon(name), `nshome:${icon}`);
  assert.equal(m.colorIcon("Clock"), "nsglossy:apps");
  const c = m.normalize({ items: [{ t: "page", path: "a", icon: "nshome:stove" }], dash: { x: { icons: { a: "nshome:stove", b: "javascript:1 2" } } } });
  assert.equal(c.items[0].icon, "nshome:stove");
  assert.deepEqual(c.dash.x.icons, { a: "nshome:stove" });
  assert.deepEqual(m.normalize({ dash: { x: { groups: [{ views: ["a"] }] } } }).dash.x.icons, {});
});
test("a hidden page can always come back", () => {
  const cfg = m.normalize({ items: [page("map")], hidden: ["home", "energy"] });
  const back = (url_path, title, show_in_sidebar) => m.canReturn({ url_path, title, show_in_sidebar }, cfg, m.placed(cfg));
  assert.equal(back("home", "home", false), true);
  assert.equal(back("energy", "energy", true), true);
  assert.equal(back("map", "Map", true), false);
  assert.equal(back("light", "light", false), false);
  assert.equal(back("profile", null, true), false);
});
test("phones and tablets are recognized", () => {
  const ua = (userAgent, maxTouchPoints = 0) => m.isMobile({ userAgent, maxTouchPoints });
  assert.ok(ua("Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148", 5));
  assert.ok(ua("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15", 5), "iPad");
  assert.ok(ua("Mozilla/5.0 (Linux; Android 15; SM-X210) AppleWebKit/537.36 Chrome/140.0 Safari/537.36", 5), "Android tablet");
  assert.ok(!ua("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15", 0), "Mac");
  assert.ok(!ua("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36", 10), "PC with a touch screen");
});
test("ticker height on phones and tablets", () => {
  assert.equal(m.tickerRoom(277, 38, 1180, true), 118);
  assert.equal(m.tickerRoom(277, 38, 1180, false), 277);
  assert.equal(m.tickerRoom(900, 38, 1180, false), 590);
  assert.equal(m.tickerRoom(277, 38, 390, true), 39);
  assert.equal(m.tickerRoom(277, 44, 390, true), 44, "one whole bar");
  assert.equal(m.tickerRoom(0, 38, 844, true), 0, "no tickers");
  assert.equal(m.normalize({ opts: {} }).opts.smallTickers, true);
  assert.equal(m.normalize({ opts: { smallTickers: false } }).opts.smallTickers, false);
});
test("moving icons", () => {
  assert.equal(m.colorFile("nsliving:washer"), "living/washer");
  assert.equal(m.colorFile("nsneon:fan"), "neon/fan");
  assert.equal(m.movingIcon("living", "Laundry", "nshome:washer"), "nsliving:washer");
  assert.equal(m.movingIcon("neon", "Laundry", "nsliving:washer"), "nsneon:washer", "from one set to the other");
  assert.equal(m.movingIcon("living", "Gym", ""), "nsliving:gym");
  assert.equal(m.movingIcon("living", "Garage", "mdi:garage"), "nsliving:garage");
  assert.equal(m.movingIcon("living", "Party", "nsemoji:pizza"), "nsemoji:pizza", "an icon someone chose stays");
  const style = m.normalize({}).style;
  assert.equal(style.play, "point");
  assert.equal(style.restIcons, true);
  assert.equal(m.normalize({ style: { play: "always", restIcons: false } }).style.play, "always");
  assert.equal(m.normalize({ style: { play: "always", restIcons: false } }).style.restIcons, false);
});
test("icons rest while their device is off", () => {
  const states = { a: { state: "off" }, b: { state: "on" }, c: { state: "0.0", attributes: {} }, d: { state: "0", attributes: { device_class: "temperature" } }, e: { state: "unlocked" }, f: { state: "locked" } };
  const rest = (id) => m.isResting(states, id);
  assert.deepEqual(["a", "b", "c", "d", "e", "f", "gone", ""].map(rest), [true, false, true, false, false, false, false, false]);
});
