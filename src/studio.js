import { css, html, LitElement, nothing, unsafeCSS } from "lit";
import { core, getHass, homeAssistant, ico, iconUrl } from "./core.js";
import {
  canReturn, clone, colorFile, colorIcon, DEFAULT_STYLE, find, HEX, ICON, keyOf, LOOKS, move, movingIcon, newGroup, newPage, normalize, nudge, paint, placed, plainIcon, safeUrl, shift, suggest, uid, viewIcon, viewKey, viewName, viewShown,
} from "./model.js";
import { isDashboard, panelIcon, panelTitle } from "./sidebar.js";
import { LOOK_CSS } from "./styles.js";

const SWATCHES = ["#ef4444", "#f97316", "#f5b301", "#22a559", "#14b8a6", "#0ea5e9", "#3b6cf6", "#7c5cff", "#c04ae0", "#ec4899", "#8d6e63", "#64748b"];
const ICONS = "home weather-partly-cloudy weather-lightning-rainy radar thermometer snowflake shield-crown shield-home tools cog account-group calendar-month clipboard-check phone newspaper-variant cctv lightbulb-group home-lightning-bolt play-box-multiple music television garage lock stove fridge water car flower paw bed sofa silverware-fork-knife star folder-outline".split(" ").map((x) => `mdi:${x}`);
const WORDS = {
  shape: ["Shape", { rounded: "Rounded", pill: "Pill", square: "Square", tab: "Folder tab" }],
  fill: ["Group headers", { none: "Plain", tint: "Soft tint", solid: "Solid color", gradient: "Gradient", glass: "Glass", outline: "Outline" }],
  active: ["Open page effect", { none: "None", bar: "Side bar", glow: "Glow", pulse: "Pulse", shimmer: "Shimmer", flow: "Flowing color", comet: "Racing border" }],
  hover: ["When you point at it", { none: "Nothing", slide: "Slide", lift: "Lift", zoom: "Zoom", spotlight: "Spotlight", tilt: "Tilt" }],
  icon: ["Icon movement", { none: "None", bounce: "Bounce", spin: "Spin", wiggle: "Wiggle", beat: "Heartbeat", flip: "Flip" }],
  play: ["Living and Neon icons", { point: "Move where you point", always: "Always move" }],
  open: ["Groups open with", { none: "No animation", slide: "Slide", cascade: "Cascade", flip: "Unfold" }],
  back: ["Menu background", { theme: "Your theme", wash: "Color wash", gradient: "Gradient", aurora: "Moving aurora" }],
  motion: ["Amount of motion", { full: "Full", calm: "Calm", off: "Off" }],
};
const p = (d) => html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${d} /></svg>`;
const I = {
  close: p("M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"),
  drag: p("M9,3H11V5H9V3M13,3H15V5H13V3M9,7H11V9H9V7M13,7H15V9H13V7M9,11H11V13H9V11M13,11H15V13H13V11M9,15H11V17H9V15M13,15H15V17H13V15M9,19H11V21H9V19M13,19H15V21H13V19Z"),
  edit: p("M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"),
  eye: p("M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z"),
  up: p("M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z"),
  down: p("M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z"),
  bin: p("M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"),
};

let iconList = null; // Home Assistant's own icons
let library = null; // the color icons: {count, cats: [{id, label, kind, icons: [[name, search words, its own set if another]]}]}
const loadIcons = async () => {
  try {
    library ||= await (await fetch(iconUrl("index.json"))).json();
  } catch {
    library = { count: 0, cats: [] };
  }
  try {
    iconList ||= (await (await fetch("/static/mdi/iconList.json")).json()).map((x) => ({ n: `mdi:${x.name}`, k: `${x.name} ${(x.keywords || []).join(" ")}`.toLowerCase() }));
  } catch {
    iconList = [];
  }
};

class Studio extends LitElement {
  static properties = { tab: { state: true }, sel: { state: true }, dash: { state: true }, note: { state: true }, busy: { state: true }, find: { state: true }, pick: { state: true }, ask: { state: true }, drop: { state: true } };

  constructor() {
    super();
    this.tab = "menu";
    this.changed = () => this.requestUpdate();
  }

  connectedCallback() {
    super.connectedCallback();
    core.listeners.add(this.changed);
    this.setAttribute("popover", "manual");
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    core.listeners.delete(this.changed);
  }

  start(native) {
    this.native = native;
    const cfg = clone(core.cfg);
    const done = placed(cfg);
    // Everything in the menu becomes an entry that can be dragged.
    for (const path of native) if (!done.has(path) && !cfg.hidden.includes(path)) cfg.items.push(newPage(path));
    this.before = JSON.stringify(cfg);
    core.setDraft(cfg);
    this.sel = this.ask = this.note = this.find = this.drop = null;
    this.dash = null;
    this.showPopover?.();
  }

  get cfg() {
    return core.draft;
  }

  touch() {
    core.setDraft(core.draft);
  }

  get dirty() {
    return this.cfg && JSON.stringify(this.cfg) !== this.before;
  }

  close(force = false) {
    if (!force && this.dirty) {
      this.ask = "close";
      return;
    }
    core.setDraft(null);
    this.hidePopover?.();
    this.remove();
  }

  async save(everyone = false) {
    this.busy = true;
    this.note = null;
    try {
      const cfg = normalize(this.cfg);
      const bad = this.cfg.items.flatMap((i) => [i, ...(i.items || [])]).find((i) => i.t === "link" && !safeUrl(i.url));
      if (bad) {
        this.sel = keyOf(bad);
        this.tab = "menu";
        this.note = "Give this link an address first, or remove it.";
        return;
      }
      if (everyone) {
        await core.save(cfg, true);
        this.note = "Saved as the starting layout for everyone in your home. Press Save to keep it for yourself too.";
        this.ask = null;
        return;
      }
      await core.save(cfg);
      core.cfg = cfg;
      this.close(true);
    } catch (err) {
      this.note = `Home Assistant did not save this: ${err?.message || err}`;
    } finally {
      this.busy = false;
    }
  }

  async reset() {
    try {
      await core.save(null);
      core.cfg = core.shared || normalize(null);
      this.close(true);
    } catch (err) {
      this.note = `Home Assistant did not save this: ${err?.message || err}`;
    }
  }

  /* ---- lookups ---- */

  titleOf(it) {
    if (it.t !== "page") return it.name || (it.t === "group" ? "Group" : it.url || "New link");
    const x = getHass().panels[it.path];
    return it.name || (x ? panelTitle(getHass(), x) : it.path);
  }

  iconOf(it) {
    if (it.icon) return it.icon;
    if (it.t === "group") return "mdi:folder-outline";
    if (it.t === "link") return "mdi:link-variant";
    const x = getHass().panels[it.path];
    return x ? panelIcon(x) : "mdi:help-circle-outline";
  }

  hiddenPages() {
    const done = placed(this.cfg);
    return Object.values(getHass().panels)
      .filter((x) => canReturn(x, this.cfg, done))
      .map((x) => ({ path: x.url_path, title: panelTitle(getHass(), x), icon: panelIcon(x) }))
      .sort((a, b) => a.title.localeCompare(b.title));
  }

  /* ---- actions on the menu ---- */

  hide(it) {
    const f = find(this.cfg, keyOf(it));
    f.list.splice(f.i, 1);
    if (it.t === "group") f.list.splice(f.i, 0, ...it.items);
    if (it.t === "page") {
      if (!this.cfg.hidden.includes(it.path)) this.cfg.hidden.push(it.path);
      this.cfg.force = this.cfg.force.filter((x) => x !== it.path);
    }
    this.sel = null;
    this.touch();
  }

  show(path) {
    this.cfg.hidden = this.cfg.hidden.filter((x) => x !== path);
    if (!this.native.has(path) && !this.cfg.force.includes(path)) this.cfg.force.push(path);
    this.cfg.items.push(newPage(path));
    this.touch();
  }

  addGroup() {
    const g = newGroup("New group");
    this.cfg.items.unshift(g);
    this.sel = keyOf(g);
    core.open = { ...core.open, [keyOf(g)]: true };
    this.touch();
    this.updateComplete.then(() => this.renderRoot.querySelector(".card input")?.select());
  }

  addLink() {
    const l = { t: "link", id: uid(), name: "New link", icon: "mdi:link-variant", url: "", newTab: false, c1: null, c2: null, badge: "", alert: null };
    this.cfg.items.push(l);
    this.sel = keyOf(l);
    this.touch();
  }

  loose() {
    return this.cfg.items.filter((i) => i.t !== "group" && this.exists(i)).map((i) => ({ key: keyOf(i), title: this.titleOf(i) }));
  }

  exists(it) {
    return it.t !== "page" || !!getHass().panels[it.path];
  }

  applyIdeas(ideas) {
    const sky = Object.keys(getHass().states).find((e) => e.startsWith("weather."));
    for (const idea of ideas) {
      const items = idea.keys.map((k) => find(this.cfg, k)).filter(Boolean);
      const at = Math.min(...items.map((f) => f.i));
      const list = items.map((f) => f.it);
      const g = newGroup(idea.name, list, { icon: idea.icon, c1: idea.c1, c2: idea.c2, weather: idea.weather && sky ? sky : "" });
      this.cfg.items = this.cfg.items.filter((x) => !list.includes(x));
      this.cfg.items.splice(at, 0, g);
    }
    this.touch();
  }

  /* ---- drag and drop, mouse and touch ---- */

  dragStart(e, key) {
    if (e.button) return;
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const scroller = this.renderRoot.querySelector("main");
    let last = e;
    const aim = () => {
      const el = this.renderRoot.elementFromPoint(last.clientX, last.clientY)?.closest?.("[data-key]");
      const target = el?.dataset.key;
      if (!target || target === key) return (this.drop = { key });
      const me = find(this.cfg, key);
      const to = find(this.cfg, target);
      const r = el.getBoundingClientRect();
      const y = (last.clientY - r.top) / r.height;
      let where = y < 0.5 ? "before" : "after";
      if (me.it.t !== "group") {
        if (to.it.t === "group" && y > 0.25) where = "into";
        else if (to.it.t !== "group" && !to.group && y > 0.33 && y < 0.67) where = "merge";
      } else if (to.group) return (this.drop = { key });
      this.drop = { key, target, where };
    };
    const tick = setInterval(() => {
      const r = scroller.getBoundingClientRect();
      const d = last.clientY < r.top + 50 ? -12 : last.clientY > r.bottom - 50 ? 12 : 0;
      if (d) {
        scroller.scrollTop += d;
        aim();
      }
    }, 30);
    const onMove = (ev) => {
      last = ev;
      aim();
    };
    const end = (ev) => {
      clearInterval(tick);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      const d = this.drop;
      this.drop = null;
      if (ev.type === "pointerup" && d?.target) {
        const res = move(this.cfg, d.key, d.target, d.where);
        if (typeof res === "string") {
          this.sel = `g:${res}`;
          core.open = { ...core.open, [this.sel]: true };
        }
        this.touch();
      }
    };
    this.drop = { key };
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }

  /* ---- fields ---- */

  text(label, value, set, props = {}) {
    return html`<label class="f"><span>${label}</span><input type=${props.type || "text"} .value=${String(value ?? "")} placeholder=${props.hint || ""} maxlength=${props.max || 80} step="any"
      @input=${(e) => { set(e.target.value); this.touch(); }} /></label>`;
  }

  check(label, value, set, help) {
    return html`<label class="c"><input type="checkbox" .checked=${!!value} @change=${(e) => { set(e.target.checked); this.touch(); }} /><span>${label}${help ? html`<small>${help}</small>` : nothing}</span></label>`;
  }

  // The icon library: color icons by subject, and Home Assistant's own one-color icons.
  // fallback is the icon that shows while none is chosen.
  iconField(id, label, value, set, fallback = "") {
    const pick = this.pick?.id === id ? this.pick : null;
    const file = colorFile(value);
    const choose = (v) => {
      set(v);
      this.pick = null;
      this.touch();
    };
    const toggle = async () => {
      if (pick) return (this.pick = null);
      this.pick = { id, q: "", cat: value && !file ? "one" : file.match(/^(neon|home|weather)\//)?.[1] || "living", n: 120 };
      await loadIcons();
      this.requestUpdate();
      await this.updateComplete;
      // On a phone the keyboard would cover the icons, so only a mouse user starts in the search box.
      if (matchMedia("(pointer:fine)").matches) this.renderRoot.querySelector(".lib input")?.focus();
    };
    return html`<div class="f"><span>${label}</span>
      <div class="in"><button class="pick" aria-label=${label} aria-expanded=${String(!!pick)} @click=${toggle}>${value || fallback ? ico(value || fallback) : nothing}<span>${value ? value.split(":")[1].replace(/-/g, " ") : "Choose an icon"}</span>${pick ? I.up : I.down}</button>
        ${value ? html`<button class="ib" title="Use the normal icon" aria-label=${`Clear ${label}`} @click=${() => choose("")}>${I.close}</button>` : nothing}</div>
      ${pick ? this.library(pick, value, choose) : nothing}
    </div>`;
  }

  library(pick, value, choose) {
    if (!library || !iconList) return html`<div class="lib"><p>Loading the icons...</p></div>`;
    const q = pick.q.toLowerCase().trim();
    const words = q.replace(/^\w+:/, "").split(/[\s-]+/).filter(Boolean);
    const all = [];
    const paint = (c) => c.icons.map(([n, k, from]) => ({ v: `ns${from || c.kind}:${n}`, t: c.kind === "flag" ? k.replace("flag country ", "") : n.replace(/-/g, " "), k }));
    if (words.length) {
      const hit = (s) => words.every((w) => s.includes(w));
      // Matches at the start of a word in the name first, then the rest.
      const hits = library.cats.flatMap(paint).filter((x) => hit(`${x.t} ${x.k}`));
      const first = (x) => (words.every((w) => ` ${x.t}`.includes(` ${w}`)) ? 0 : 1);
      all.push(...hits.sort((a, b) => first(a) - first(b)), ...iconList.filter((x) => hit(x.k)).map((x) => ({ v: x.n, t: x.n })));
    } else if (pick.cat === "one") all.push(...[...new Set([...ICONS, ...iconList.map((x) => x.n)])].map((n) => ({ v: n, t: n })));
    else all.push(...paint(library.cats.find((c) => c.id === pick.cat) || library.cats[0] || { icons: [] }));
    const more = (e) => {
      const g = e.currentTarget;
      if (all.length > pick.n && g.scrollTop + g.clientHeight > g.scrollHeight - 200) this.pick = { ...pick, n: pick.n + 120 };
    };
    const typed = pick.q.trim();
    return html`<div class="lib" @keydown=${(e) => {
        if (e.key === "Escape") { this.pick = null; e.stopPropagation(); }
        if (e.key === "Enter" && e.target.localName === "input" && all[0]) choose(all[0].v);
      }}>
      <input type="text" aria-label="Search icons" autocomplete="off" placeholder=${`Search ${(Math.floor((library.count + iconList.length) / 100) * 100).toLocaleString("en-US")} icons`} .value=${pick.q} @input=${(e) => (this.pick = { ...pick, q: e.target.value, n: 120 })} />
      <div class="cats">${[...library.cats, { id: "one", label: "One color" }].map((c) => html`<button class=${!q && c.id === pick.cat ? "on" : ""} aria-pressed=${String(!q && c.id === pick.cat)} @click=${() => (this.pick = { ...pick, q: "", cat: c.id, n: 120 })}>${c.label}</button>`)}</div>
      ${/^(?!mdi:|ns)[a-z0-9]+:[a-z0-9_-]+$/i.test(typed) && ICON.test(typed) ? html`<button class="own" @click=${() => choose(typed)}>${ico(typed)} Use ${typed}</button>` : nothing}
      <div class="grid" @scroll=${more}>${all.slice(0, pick.n).map((x) => html`<button title=${x.t} aria-label=${x.t} class=${x.v === value ? "on" : ""} @click=${() => choose(x.v)}>${ico(x.v, "plays")}</button>`)}</div>
      ${all.length ? nothing : html`<p>No icon found. Try another word.</p>`}
    </div>`;
  }

  // Give everything in the list a color icon that fits its name, or go back to one-color icons.
  recolor(entries, on) {
    for (const x of entries) {
      if (on && !colorFile(x.get())) x.set(colorIcon(x.name, x.other));
      if (!on && colorFile(x.get())) x.set(x.group ? plainIcon(x.name) : "");
    }
    this.touch();
  }

  recolorButton(entries) {
    if (!entries.length) return nothing;
    const on = entries.some((x) => !colorFile(x.get()));
    return html`<button @click=${() => this.recolor(entries, on)}>${ico(on ? "nsemoji:artist-palette" : "mdi:palette-outline")} ${on ? "Use color icons" : "Use one-color icons"}</button>${this.movingButtons(entries)}`;
  }

  // The same, with one of the moving sets.
  movingButtons(entries) {
    if (!entries.length) return nothing;
    const use = (kind) => {
      for (const x of entries) x.set(movingIcon(kind, x.name, x.get(), x.other));
      this.touch();
    };
    return html`<button @click=${() => use("living")}>${ico("nsliving:house", "plays")} Use Living icons</button><button @click=${() => use("neon")}>${ico("nsneon:house", "plays")} Use Neon icons</button>`;
  }

  // Search box with suggestions: entities. id keeps each open list apart.
  combo(id, label, value, set, { domain, hint }) {
    const open = this.find?.id === id;
    const q = open ? this.find.q.toLowerCase().trim() : "";
    let hits = [];
    if (open) {
      const words = q.split(/\s+/);
      for (const [eid, s] of Object.entries(getHass().states)) {
        if (domain && !eid.startsWith(`${domain}.`)) continue;
        const name = s.attributes.friendly_name || eid;
        const hay = `${name} ${eid}`.toLowerCase();
        if (words.every((w) => hay.includes(w))) hits.push({ v: eid, name, state: `${s.state}${s.attributes.unit_of_measurement ? ` ${s.attributes.unit_of_measurement}` : ""}` });
        if (hits.length >= 30) break;
      }
    }
    const choose = (v) => {
      set(v);
      this.find = null;
      this.touch();
    };
    const shown = open ? this.find.q : value && (getHass().states[value]?.attributes.friendly_name || value);
    return html`<div class="f combo"><span>${label}</span>
      <div class="in">
        <input type="text" aria-label=${label} autocomplete="off" .value=${shown || ""} placeholder=${hint || ""}
          @focus=${(e) => { this.find = { id, q: "" }; e.target.select(); }}
          @input=${(e) => { this.find = { id, q: e.target.value }; }}
          @keydown=${(e) => {
            if (e.key === "Escape") { this.find = null; e.stopPropagation(); }
            if (e.key === "Enter" && hits[0]) choose(hits[0].v);
          }}
          @blur=${() => setTimeout(() => this.find?.id === id && (this.find = null), 150)} />
        ${value ? html`<button class="ib" title="Clear" aria-label=${`Clear ${label}`} @click=${() => choose("")}>${I.close}</button>` : nothing}
      </div>
      ${open
        ? html`<div class="hits" @pointerdown=${(e) => e.preventDefault()}>
            ${hits.map((h) => html`<button title=${h.v} aria-label=${h.name} @click=${() => choose(h.v)}><b>${h.name}</b><small>${h.v} · ${h.state}</small></button>`)}
            ${hits.length ? nothing : html`<p>Nothing found</p>`}</div>`
        : nothing}
    </div>`;
  }

  colors(it, label = "Color") {
    const pick = (k, v) => {
      it[k] = v;
      if (k === "c1") it.c2 = null;
      this.touch();
    };
    const c2 = it.c1 ? it.c2 || shift(it.c1) : null;
    return html`<div class="f"><span>${label}</span>
      <div class="sw">
        <button class="none ${it.c1 ? "" : "on"}" title="No color" aria-label="No color" @click=${() => pick("c1", null)}>${I.close}</button>
        ${SWATCHES.map((c) => html`<button style=${`background:linear-gradient(135deg,${c},${shift(c)})`} class=${it.c1 === c ? "on" : ""} aria-label=${`Color ${c}`} aria-pressed=${String(it.c1 === c)} @click=${() => pick("c1", c)}></button>`)}
      </div>
      <div class="two">
        <label>Main <input type="color" .value=${it.c1 || "#3b6cf6"} @input=${(e) => HEX.test(e.target.value) && pick("c1", e.target.value)} /></label>
        ${c2 ? html`<label>Blends into <input type="color" .value=${c2} @input=${(e) => pick("c2", e.target.value)} /></label>` : nothing}
      </div>
    </div>`;
  }

  // Live reading, alert and weather: the same for menu entries and dashboard tab groups.
  liveFields(id, it, weather) {
    const a = it.alert;
    return html`
      ${weather ? this.combo(`${id}w`, "Animated weather", it.weather, (v) => (it.weather = v), { domain: "weather", hint: "Pick a weather entity" }) : nothing}
      ${this.combo(`${id}b`, "Live reading", it.badge, (v) => (it.badge = v), { hint: "Temperature, count, open door..." })}
      ${this.combo(`${id}a`, "Flash as an alert", a?.entity, (v) => (it.alert = v ? { op: "on", value: 0, color: "#ff3b30", ...a, entity: v } : null), { hint: "For example Stove in use" })}
      ${a ? html`<div class="row3"><select aria-label="Alert when" .value=${a.op} @change=${(e) => { a.op = e.target.value; this.touch(); }}>
          ${Object.entries({ on: "while it is on", off: "while it is off", above: "when above", below: "when below" }).map(([k, v]) => html`<option value=${k} ?selected=${a.op === k}>${v}</option>`)}</select>
          ${a.op === "above" || a.op === "below" ? html`<input type="number" step="any" aria-label="Limit" .value=${String(a.value)} @input=${(e) => { a.value = parseFloat(e.target.value) || 0; this.touch(); }} />` : nothing}
          <input type="color" aria-label="Alert color" .value=${a.color} @input=${(e) => { a.color = e.target.value; this.touch(); }} /></div>` : nothing}`;
  }

  /* ---- the menu tab ---- */

  card(it) {
    const key = keyOf(it);
    const dashboard = it.t === "page" && isDashboard(getHass().panels[it.path]);
    const groups = this.cfg.items.filter((g) => g.t === "group");
    const home = find(this.cfg, key)?.group;
    return html`<div class="card">
      ${this.text("Name", it.name, (v) => (it.name = v), { hint: it.t === "page" ? this.titleOf({ ...it, name: "" }) : "" })}
      ${it.t === "link" ? html`${this.text("Address", it.url, (v) => (it.url = v), { hint: "/config/automation or 192.168.1.20:8080", max: 1000 })}
        ${this.check("Open in a new browser tab", it.newTab, (v) => (it.newTab = v))}` : nothing}
      ${it.t === "group" ? this.members(it) : groups.length ? html`<label class="f"><span>Lives in</span><select @change=${(e) => {
          const f = find(this.cfg, key);
          f.list.splice(f.i, 1);
          const g = groups.find((x) => x.id === e.target.value);
          if (g) { g.items.push(it); core.open = { ...core.open, [keyOf(g)]: true }; } else this.cfg.items.push(it);
          this.touch();
        }}><option value="" ?selected=${!home}>The menu itself</option>${groups.map((g) => html`<option value=${g.id} ?selected=${home === g}>${g.name || "Group"}</option>`)}</select></label>` : nothing}
      ${dashboard ? this.check("Show this dashboard's tabs under it", it.views, (v) => { it.views = v; if (v) core.open = { ...core.open, [key]: true }; }, "Adds a small arrow that opens its tabs right in the menu") : nothing}
      ${this.iconField(`${key}i`, "Icon", it.icon, (v) => (it.icon = v), this.iconOf(it))}
      ${this.colors(it)}
      ${this.liveFields(key, it, it.t === "group")}
      <div class="acts">
        <button @click=${() => { nudge(this.cfg, key, -1); this.touch(); }}>${I.up} Up</button>
        <button @click=${() => { nudge(this.cfg, key, 1); this.touch(); }}>${I.down} Down</button>
        <button class="bad" @click=${() => this.hide(it)}>${I.bin} ${it.t === "group" ? "Remove group" : it.t === "link" ? "Remove link" : "Hide from menu"}</button>
      </div>
    </div>`;
  }

  members(g) {
    const others = this.cfg.items.filter((i) => i.t !== "group" && this.exists(i));
    const chip = (it, on) => html`<button class="chip ${on ? "on" : ""}" aria-pressed=${String(on)} @click=${() => {
      if (on) {
        g.items = g.items.filter((x) => x !== it);
        this.cfg.items.splice(this.cfg.items.indexOf(g) + 1, 0, it);
      } else {
        this.cfg.items = this.cfg.items.filter((x) => x !== it);
        g.items.push(it);
      }
      core.open = { ...core.open, [keyOf(g)]: true };
      this.touch();
    }}>${ico(this.iconOf(it))}${this.titleOf(it)}</button>`;
    return html`<div class="f"><span>What goes in it (click to add or take out)</span><div class="chips">${g.items.map((i) => chip(i, true))}${others.map((i) => chip(i, false))}</div></div>`;
  }

  row(it, inGroup) {
    const key = keyOf(it);
    const d = this.drop;
    const at = d?.target === key ? d.where : "";
    const missing = !this.exists(it);
    return html`<li class=${inGroup ? "kid" : ""}>
      <div class=${`line ${at} ${d?.key === key ? "moving" : ""} ${it.t} ${this.sel === key ? "sel" : ""}`} data-key=${key} style=${it.c1 ? `--k:${it.c1}` : ""}>
        <span class="grip" title="Drag" @pointerdown=${(e) => this.dragStart(e, key)}>${I.drag}</span>
        <button class="name" aria-expanded=${String(this.sel === key)} @click=${() => { this.sel = this.sel === key ? null : key; }}>
          ${ico(this.iconOf(it))}<span>${this.titleOf(it)}${missing ? html`<small>not available right now</small>` : nothing}</span>
          <i>${I.edit}</i>
        </button>
        ${it.t === "page" ? html`<button class="ib" title="Hide from the menu" aria-label=${`Hide ${this.titleOf(it)}`} @click=${() => this.hide(it)}>${I.eye}</button>` : nothing}
      </div>
      ${this.sel === key ? this.card(it) : nothing}
    </li>`;
  }

  menuTab() {
    const ideas = suggest(this.loose());
    const hidden = this.hiddenPages();
    return html`
      ${ideas.length ? html`<div class="idea"><div><b>Sort it for me</b><p>I can make ${ideas.map((i) => i.name).join(", ").replace(/, ([^,]*)$/, " and $1")} from what is in your menu. You can change anything afterwards.</p></div><button class="go" @click=${() => this.applyIdeas(ideas)}>Do it</button></div>` : nothing}
      <div class="bar"><button @click=${this.addGroup}>+ New group</button><button @click=${this.addLink}>+ New link</button>${this.recolorButton(this.cfg.items.flatMap((g) => [g, ...(g.items || [])]).map((it) => ({ name: this.titleOf(it), group: it.t === "group", other: it.t === "group" ? "nsemoji:file-folder" : it.t === "link" ? "nsemoji:link" : undefined, get: () => it.icon, set: (v) => (it.icon = v) })))}</div>
      <p class="hint">Drag by the dots. Drop one item onto another to make a group. Click a name to change its color, icon and effects.</p>
      <ul>${this.cfg.items.map((it) => html`${this.row(it, false)}${it.t === "group" ? it.items.map((c) => this.row(c, true)) : nothing}`)}</ul>
      ${hidden.length ? html`<h3>Not in the menu</h3><div class="chips">${hidden.map((x) => html`<button class="chip" title="Add to the menu" @click=${() => this.show(x.path)}>${ico(x.icon)}${x.title}</button>`)}</div>` : nothing}`;
  }

  /* ---- the dashboard tabs tab ---- */

  dashTab() {
    const hass = getHass();
    const all = Object.values(hass.panels).filter(isDashboard).map((x) => ({ path: x.url_path, title: x.title ? panelTitle(hass, x) : "Overview" }));
    const cur = location.pathname.split("/")[1];
    const path = this.dash || (all.find((x) => x.path === cur) || all[0])?.path;
    if (!path) return html`<p class="hint">You have no dashboards yet.</p>`;
    const views = core.viewsOf(path);
    const list = (views || []).map((v, i) => ({ v, i, k: viewKey(v, i) })).filter((x) => viewShown(x.v, hass.user?.id));
    const d = this.cfg.dash[path];
    const edit = () => (this.cfg.dash[path] ||= { mode: "row", names: {}, icons: {}, groups: [] });
    const tabIcon = (x) => d?.icons[x.k] || "";
    const setTabIcon = (x, v) => {
      if (v) edit().icons[x.k] = v;
      else if (d) delete d.icons[x.k];
    };
    const loose = list.filter((x) => !d?.groups.some((g) => g.views.includes(x.k)));
    const add = () => {
      const g = { id: uid(), name: "New group", icon: "", c1: SWATCHES[(d?.groups.length || 0) * 3 % 12], c2: null, badge: "", alert: null, weather: "", views: [] };
      edit().groups.push(g);
      this.sel = `d:${g.id}`;
      this.touch();
    };
    const go = () => {
      history.pushState(null, "", `/${path}`);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    };
    return html`
      <label class="f"><span>Dashboard</span><select @change=${(e) => { this.dash = e.target.value; this.sel = null; }}>${all.map((x) => html`<option value=${x.path} ?selected=${x.path === path}>${x.title}</option>`)}</select></label>
      ${path !== cur ? html`<div class="bar"><button @click=${go}>Open it, to see changes live</button></div>` : nothing}
      ${views === undefined ? html`<p class="hint">Loading its tabs...</p>` : list.length < 2 ? html`<p class="hint">This dashboard has fewer than two tabs, so there is nothing to group. Add tabs with the pencil at its top right first.</p>` : html`
        <p class="hint">Make a group and pick the tabs that go in it. They become one tab, with its sub-tabs behind it.</p>
        ${d?.groups.length ? html`<label class="f"><span>Sub-tabs show as</span><select @change=${(e) => { d.mode = e.target.value; this.touch(); }}><option value="row" ?selected=${d.mode === "row"}>A second row under the tabs</option><option value="menu" ?selected=${d.mode === "menu"}>A drop-down menu</option></select></label>` : nothing}
        <ul>${(d?.groups || []).map((g, n) => {
          const key = `d:${g.id}`;
          const chip = (x) => {
            const on = g.views.includes(x.k);
            return html`<button class="chip ${on ? "on" : ""}" aria-pressed=${String(on)} @click=${() => {
              for (const o of d.groups) o.views = o.views.filter((k) => k !== x.k);
              if (!on) g.views.push(x.k);
              this.touch();
            }}>${viewIcon(d, x.v, x.i) ? ico(viewIcon(d, x.v, x.i)) : nothing}${viewName(d, x.v, x.i)}</button>`;
          };
          const free = list.filter((x) => g.views.includes(x.k) || !d.groups.some((o) => o.views.includes(x.k)));
          const mine = g.views.map((k) => list.find((x) => x.k === k)).filter(Boolean);
          return html`<li><div class="line group ${this.sel === key ? "sel" : ""}" style=${g.c1 ? `--k:${g.c1}` : ""}><button class="name" aria-expanded=${String(this.sel === key)} @click=${() => (this.sel = this.sel === key ? null : key)}>${ico(g.icon || "mdi:tab")}<span>${g.name || "Group"}<small>${mine.length ? mine.map((x) => viewName(d, x.v, x.i)).join(", ") : "no tabs yet"}</small></span><i>${I.edit}</i></button></div>
            ${this.sel === key ? html`<div class="card">
              ${this.text("Name", g.name, (v) => (g.name = v))}
              <div class="f"><span>Its sub-tabs (click to add or take out)</span><div class="chips">${free.map(chip)}</div></div>
              ${mine.map((x) => html`${this.text(`Label for ${viewName(null, x.v, x.i)}`, d.names[x.k], (v) => { if (v) d.names[x.k] = v; else delete d.names[x.k]; }, { hint: viewName(null, x.v, x.i) })}
                ${this.iconField(`${key}${x.k}`, `Icon for ${viewName(null, x.v, x.i)}`, tabIcon(x), (v) => setTabIcon(x, v), x.v.icon || "")}`)}
              ${this.iconField(`${key}i`, "Icon", g.icon, (v) => (g.icon = v))}
              ${this.colors(g)}
              ${this.liveFields(key, g, true)}
              <div class="acts"><button class="bad" @click=${() => { d.groups.splice(n, 1); this.sel = null; this.touch(); }}>${I.bin} Remove group</button></div></div>` : nothing}</li>`;
        })}</ul>
        <div class="bar"><button @click=${add}>+ New tab group</button>${this.recolorButton([
          ...(d?.groups || []).map((g) => ({ name: g.name, group: true, other: "nsemoji:card-index-dividers", get: () => g.icon, set: (v) => (g.icon = v) })),
          ...list.map((x) => ({ name: viewName(d, x.v, x.i), get: () => tabIcon(x), set: (v) => setTabIcon(x, v) })),
        ])}</div>
        ${loose.length ? html`<h3>${d?.groups.length ? "Icons for the other tabs" : "Tab icons"}</h3>${loose.map((x) => this.iconField(`t:${path}:${x.k}`, viewName(null, x.v, x.i), tabIcon(x), (v) => setTabIcon(x, v), x.v.icon || ""))}` : nothing}`}`;
  }

  /* ---- looks ---- */

  looksTab() {
    const s = this.cfg.style;
    const set = (look) => {
      const { name, ...rest } = look;
      Object.assign(s, rest);
      this.touch();
    };
    const surprise = () => {
      const any = (o) => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
      const c1 = SWATCHES[Math.floor(Math.random() * SWATCHES.length)];
      const r = { c1, c2: shift(c1, 30 + Math.random() * 90) };
      for (const k of ["shape", "fill", "active", "hover", "icon", "open", "back"]) r[k] = any(WORDS[k][1]);
      if (r.active === "none") r.active = "glow";
      set(r);
    };
    return html`
      <div class="looks">${Object.entries(LOOKS).map(([k, l]) => {
        const on = Object.keys(l).every((x) => x === "name" || s[x] === l[x]);
        return html`<button class="look ${on ? "on" : ""}" aria-pressed=${String(on)} @click=${() => set(l)}>
          <div class="demo" data-ss-shape=${l.shape} data-ss-fill=${l.fill} data-ss-active=${l.active} data-ss-hover=${l.hover} data-ss-icon=${l.icon} data-ss-motion=${s.motion} style=${l.c1 ? `--ss-s1:${l.c1};--ss-s2:${l.c2};--ss-sf1:${paint(l.c1, l.c2).f1};--ss-sf2:${paint(l.c1, l.c2).f2};--ss-sink:#fff` : ""}>
            <div class="ss-row hdr"><div class="ss-fx"></div><div class="ss-main">Group</div></div>
            <div class="ss-row act"><div class="ss-fx"></div><div class="ss-main">Open page</div></div>
          </div>${l.name}</button>`;
      })}</div>
      <div class="bar"><button @click=${surprise}>Surprise me</button><button @click=${() => set({ ...DEFAULT_STYLE, motion: s.motion })}>Back to plain</button></div>
      ${this.colors(s, "Overall color")}
      <p class="hint">Groups with their own color keep it.</p>
      ${Object.entries(WORDS).map(([k, [label, names]]) => html`<div class="f"><span>${label}</span><div class="seg">${Object.entries(names).map(([v, n]) => html`<button class=${s[k] === v ? "on" : ""} aria-pressed=${String(s[k] === v)} @click=${() => { s[k] = v; this.touch(); }}>${n}</button>`)}</div></div>`)}
      ${this.check("Color the icons inside a colored group", s.tintIcons, (v) => (s.tintIcons = v))}
      ${this.check("Living and Neon icons rest while their device is off", s.restIcons, (v) => (s.restIcons = v), "They follow the live value of the item: gray and still when it is off, idle or 0")}
      ${this.check("Use this look on dashboard tab groups too", s.topTabs, (v) => (s.topTabs = v))}`;
  }

  moreTab() {
    const o = this.cfg.opts;
    const admin = getHass().user?.is_admin;
    const download = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(normalize(this.cfg), null, 2)], { type: "application/json" }));
      a.download = "navstudio.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    const load = async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      try {
        const raw = JSON.parse(await f.text());
        if (!Array.isArray(raw?.items)) throw new Error();
        core.setDraft(normalize(raw));
        this.note = "Loaded. Press Save to keep it.";
      } catch {
        this.note = "That file is not a NavStudio layout.";
      }
    };
    return html`
      ${this.check("Only one group open at a time", o.accordion, (v) => (o.accordion = v))}
      ${this.check("Start with every group closed", o.startFolded, (v) => (o.startFolded = v), "Otherwise each device remembers what you left open")}
      ${this.check("Show how many items a closed group holds", o.counts, (v) => (o.counts = v))}
      ${this.check("Search box at the top of the menu", o.search, (v) => (o.search = v))}
      <h3>Phones and tablets</h3>
      ${this.check("Keep the HATickerSec news tickers small", o.smallTickers, (v) => (o.smallTickers = v), "On: up to 10% of the screen, so the menu keeps its pages. Off: up to 50%. NavStudio detects phones and tablets by itself. Computers keep the size set in HATickerSec.")}
      <h3>Backup</h3>
      <div class="bar"><button @click=${download}>Save a copy to a file</button><button @click=${() => this.renderRoot.querySelector("#file").click()}>Load from a file</button><input id="file" type="file" accept=".json,application/json" hidden @change=${load} /></div>
      ${admin ? html`<h3>Everyone in your home</h3><p class="hint">People who have not made their own layout get this one.</p>
        ${this.ask === "all" ? html`<div class="bar"><button class="go" @click=${() => this.save(true)}>Yes, use it for everyone</button><button @click=${() => (this.ask = null)}>No</button></div>` : html`<div class="bar"><button @click=${() => (this.ask = "all")}>Use this layout for everyone</button></div>`}` : nothing}
      <h3>Start over</h3>
      ${this.ask === "reset" ? html`<p class="hint">This removes your groups, colors and links.</p><div class="bar"><button class="bad" @click=${() => this.reset()}>Yes, remove them</button><button @click=${() => (this.ask = null)}>Keep them</button></div>` : html`<div class="bar"><button @click=${() => (this.ask = "reset")}>Go back to the original menu</button></div>`}`;
  }

  render() {
    if (!this.cfg) return nothing;
    const tabs = { menu: "Left menu", dash: "Dashboard tabs", looks: "Looks", more: "More" };
    return html`<section role="dialog" aria-label="NavStudio" @keydown=${(e) => { e.stopPropagation(); if (e.key === "Escape") this.close(); }}>
      <header><h2>NavStudio</h2><button class="ib" title="Close" aria-label="Close" @click=${() => this.close()}>${I.close}</button></header>
      <nav role="tablist">${Object.entries(tabs).map(([k, v]) => html`<button role="tab" aria-selected=${String(this.tab === k)} @click=${() => { this.tab = k; this.sel = null; this.ask = null; }}>${v}</button>`)}</nav>
      <main>${window.__easySidebarPro?.status === "active" ? html`<p class="note">Easy Sidebar Pro is also running. Remove one of the two, because both change the same menu.</p>` : nothing}
        ${{ menu: () => this.menuTab(), dash: () => this.dashTab(), looks: () => this.looksTab(), more: () => this.moreTab() }[this.tab]()}</main>
      ${this.note ? html`<p class="note" role="status">${this.note}</p>` : nothing}
      <footer>${this.ask === "close"
        ? html`<span>Leave without saving?</span><button @click=${() => (this.ask = null)}>Stay</button><button class="bad" @click=${() => this.close(true)}>Discard changes</button>`
        : html`<span>${this.dirty ? "You are seeing a live preview" : ""}</span><button @click=${() => this.close()}>Cancel</button><button class="go" ?disabled=${this.busy} @click=${() => this.save()}>Save</button>`}</footer>
    </section>`;
  }

  static styles = [unsafeCSS(LOOK_CSS), css`
    :host{position:fixed;inset:0 0 0 auto;width:min(420px,100vw);height:100dvh;margin:0;padding:0;border:0;background:none;color:var(--primary-text-color);font-family:var(--ha-font-family-body,Roboto,sans-serif);font-size:14px;overflow:visible}
    *{box-sizing:border-box}
    section{height:100%;display:flex;flex-direction:column;background:var(--card-background-color,#fff);box-shadow:-8px 0 40px rgba(0,0,0,.4);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
    header{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 4px 20px}
    h2{margin:0;font-size:20px;font-weight:600}h3{margin:22px 0 6px;font-size:14px}
    nav{display:flex;padding:0 12px;border-bottom:1px solid var(--divider-color)}
    nav button{flex:auto;border:0;background:none;padding:12px 6px;font:inherit;font-weight:500;color:var(--secondary-text-color);cursor:pointer;border-bottom:3px solid transparent}
    nav button[aria-selected=true]{color:var(--primary-text-color);border-color:var(--primary-color)}
    main{flex:1;overflow:auto;padding:16px 16px 40px;overscroll-behavior:contain}
    footer{display:flex;align-items:center;gap:8px;padding:12px 16px;border-top:1px solid var(--divider-color)}footer span{flex:1;color:var(--secondary-text-color);font-size:13px}
    button{font:inherit;color:inherit}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-color);outline-offset:1px}
    svg{width:20px;height:20px;fill:currentColor;flex:none}ha-icon{--mdc-icon-size:22px;flex:none}
    .bar{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
    .bar button,footer button,.acts button,.go{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--divider-color);background:none;border-radius:10px;padding:0 14px;min-height:40px;font-weight:500;cursor:pointer}
    button.go{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:transparent}button.bad{color:var(--error-color,#db4437);border-color:currentColor}button:disabled{opacity:.5}
    .hint{color:var(--secondary-text-color);font-size:13px;line-height:1.45;margin:6px 0 12px}
    .note{margin:0;padding:10px 16px;background:color-mix(in srgb,var(--warning-color,#ffa600) 20%,transparent)}main .note{margin-bottom:12px;border-radius:10px}
    .idea{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--primary-color) 13%,transparent)}.idea p{margin:4px 0 0;font-size:13px;line-height:1.4}.idea .go{flex:none}
    ul{list-style:none;margin:0;padding:0}li{margin-bottom:4px}li.kid{margin-inline-start:26px}
    .line{position:relative;display:flex;align-items:center;border-radius:10px;background:color-mix(in srgb,var(--primary-text-color) 5%,transparent)}
    .line.group{background:color-mix(in srgb,var(--k,var(--primary-text-color)) 16%,transparent);font-weight:600}.line ha-icon{color:var(--k,var(--secondary-text-color))}
    .line.sel{box-shadow:0 0 0 2px var(--primary-color)}.line.moving{opacity:.4}
    .line.into,.line.merge{box-shadow:0 0 0 2px var(--primary-color);background:color-mix(in srgb,var(--primary-color) 25%,transparent)}
    .line.before::before,.line.after::after{content:"";position:absolute;left:0;right:0;height:3px;border-radius:3px;background:var(--primary-color)}.line.before::before{top:-4px}.line.after::after{bottom:-4px}
    .grip{padding:12px 4px 12px 10px;cursor:grab;touch-action:none;color:var(--secondary-text-color);display:flex}
    .name{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:0 10px;min-height:46px;border:0;background:none;text-align:start;cursor:pointer}.name span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.name i{opacity:.45;display:flex}.name i svg{width:16px;height:16px}
    small{display:block;color:var(--secondary-text-color);font-weight:400;font-size:12px;overflow:hidden;text-overflow:ellipsis}
    .ib{border:0;background:none;width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none;color:var(--secondary-text-color)}
    .card{padding:12px;margin:4px 0 12px;border:1px solid var(--divider-color);border-radius:12px}
    .f{display:block;margin-bottom:14px}.f>span{display:block;font-size:13px;color:var(--secondary-text-color);margin-bottom:5px}
    input:not([type]),input[type=text],input[type=number],select{width:100%;height:42px;border:1px solid var(--divider-color);border-radius:10px;background:var(--card-background-color,#fff);color:inherit;font:inherit;padding:0 12px}
    input[type=color]{width:42px;height:32px;padding:0;border:1px solid var(--divider-color);border-radius:8px;background:none;cursor:pointer;vertical-align:middle}
    .c{display:flex;gap:12px;align-items:flex-start;padding:9px 0;cursor:pointer;line-height:1.35}.c input{width:20px;height:20px;margin:0;accent-color:var(--primary-color);flex:none}
    .chips{display:flex;flex-wrap:wrap;gap:6px}.chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--divider-color);background:none;border-radius:18px;padding:0 12px;min-height:36px;cursor:pointer}.chip ha-icon{--mdc-icon-size:18px}.chip.on{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:transparent}
    .sw{display:flex;flex-wrap:wrap;gap:7px}.sw button{width:32px;height:32px;border-radius:50%;border:0;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}.sw .none{border:1px solid var(--divider-color);background:none}.sw .on{box-shadow:0 0 0 2px var(--card-background-color,#fff),0 0 0 4px var(--primary-text-color)}
    .two{display:flex;gap:18px;margin-top:10px;font-size:13px}
    .in{display:flex;align-items:center;gap:6px}.in input{flex:1;min-width:0}.in .ib{width:36px}
    .hits{margin-top:4px;max-height:230px;overflow:auto;border:1px solid var(--divider-color);border-radius:10px}.hits button{display:block;width:100%;text-align:start;border:0;background:none;padding:8px 12px;cursor:pointer}.hits b{font-weight:500}.hits button:hover{background:color-mix(in srgb,var(--primary-color) 15%,transparent)}.hits p{margin:12px}
    .ss-pic{width:26px;height:26px;margin:0}.chip .ss-pic,.bar .ss-pic{width:20px;height:20px}
    .pick{flex:1;min-width:0;display:flex;align-items:center;gap:12px;height:46px;padding:0 12px;border:1px solid var(--divider-color);border-radius:10px;background:none;cursor:pointer;text-align:start}.pick span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pick span::first-letter{text-transform:uppercase}
    .lib{margin-top:6px;padding:10px;border:1px solid var(--divider-color);border-radius:12px}.lib p{margin:12px 4px}
    .cats{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0}.cats button,.own{border:1px solid var(--divider-color);background:none;border-radius:16px;min-height:32px;padding:0 10px;font-size:12.5px;cursor:pointer}.cats .on{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:transparent}.own{display:flex;align-items:center;gap:8px;margin-bottom:8px}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));max-height:300px;overflow:auto;overscroll-behavior:contain}.grid button{height:46px;padding:0;border:0;border-radius:10px;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer}.grid button:hover{background:color-mix(in srgb,var(--primary-color) 18%,transparent)}.grid .on{box-shadow:inset 0 0 0 2px var(--primary-color)}.grid .ss-pic{width:30px;height:30px}
    .row3{display:flex;gap:8px;align-items:center;margin:-6px 0 14px}.row3 input[type=number]{width:90px}
    .acts{display:flex;flex-wrap:wrap;gap:8px}.acts button{padding:0 12px;font-size:13px}
    .seg{display:flex;flex-wrap:wrap;gap:6px}.seg button{border:1px solid var(--divider-color);background:none;border-radius:9px;min-height:36px;padding:0 12px;cursor:pointer}.seg .on{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:transparent}
    .looks{display:grid;grid-template-columns:1fr 1fr;gap:10px}.look{border:1px solid var(--divider-color);background:none;border-radius:14px;padding:10px;cursor:pointer;font-weight:500}.look.on{box-shadow:0 0 0 2px var(--primary-color)}
    .demo{--ss-text:var(--primary-text-color);margin-bottom:8px;overflow:hidden;border-radius:8px}.demo .ss-row{height:32px;margin:4px;display:flex;align-items:center}.demo .ss-main{position:relative;padding:0 12px;font-size:13px;color:var(--fg,var(--primary-text-color))}
    @media (max-width:600px){:host{width:100vw}}
  `];
}
customElements.get("navstudio-editor") || customElements.define("navstudio-editor", Studio);

export function openStudio(sb) {
  if (!core.cfg) return;
  const root = homeAssistant().shadowRoot;
  if (root.querySelector("navstudio-editor")) return;
  const el = document.createElement("navstudio-editor");
  root.appendChild(el);
  // On a phone the menu is a drawer over the page: close it, the editor covers the screen.
  if (sb.narrow) sb.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true, detail: { open: false } }));
  el.start(new Set(sb._ssNative || []));
}
