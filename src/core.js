import { html, nothing, render } from "lit";
import { badgeOf, clone, colorFile, colorVars, isAlert, isResting, normalize, paint, shift, sky } from "./model.js";
import { FLY_CSS } from "./styles.js";

export const KEY = "navstudio";
export const homeAssistant = () => document.querySelector("home-assistant");
export const getHass = () => homeAssistant()?.hass;
export const here = () => decodeURI(location.pathname).replace(/\/+$/, "");
export const CHEV = html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z"/></svg>`;

/* ---- the one shared state ---- */

class Core {
  cfg = null; // what is on screen
  own = null; // this user's saved layout
  shared = null; // the household default
  draft = null; // while the studio is open
  listeners = new Set();
  views = new Map();
  open = {};
  conn = null;

  get active() {
    return this.draft || this.cfg;
  }

  async connect(hass) {
    if (this.conn === hass.connection) return;
    this.conn = hass.connection;
    this.openKey = `${KEY}_open_${hass.user?.id}`;
    try {
      this.open = JSON.parse(localStorage.getItem(this.openKey)) || {};
    } catch {
      this.open = {};
    }
    const sub = (type, field) =>
      this.conn.subscribeMessage(({ value }) => {
        this[field] = value ? normalize(value) : null;
        this.got = { ...this.got, [field]: true };
        if (this.got.own && this.got.shared) {
          const first = !this.cfg;
          this.cfg = this.own || this.shared || normalize(null);
          if (first && this.cfg.opts.startFolded) this.open = {};
          this.changed();
        }
      }, { type, key: KEY });
    try {
      await sub("frontend/subscribe_user_data", "own");
      await sub("frontend/subscribe_system_data", "shared");
    } catch (err) {
      console.warn("NavStudio: could not read its settings", err);
      this.got = { own: true, shared: true };
      this.cfg ||= normalize(null);
      this.changed();
    }
    this.conn.subscribeEvents((ev) => {
      this.views.delete(ev.data?.url_path || "lovelace");
      this.changed();
    }, "lovelace_updated").catch(() => {});
  }

  changed() {
    for (const f of this.listeners) f();
  }

  setDraft(cfg) {
    this.draft = cfg;
    this.changed();
  }

  async save(cfg, everyone = false) {
    const value = cfg ? normalize(cfg) : null;
    if (everyone) {
      await this.conn.sendMessagePromise({ type: "frontend/set_system_data", key: KEY, value });
      return;
    }
    await this.conn.sendMessagePromise({ type: "frontend/set_user_data", key: KEY, value });
  }

  toggle(id, siblings) {
    const next = !this.open[id];
    if (next && this.active.opts.accordion) for (const s of siblings) delete this.open[s];
    this.open = { ...this.open, [id]: next };
    try {
      localStorage.setItem(this.openKey, JSON.stringify(this.open));
    } catch {
      /* private browsing: only this visit remembers it */
    }
    this.changed();
  }

  // The views of a dashboard, read once and again after someone edits it. undefined while loading.
  viewsOf(path) {
    if (this.views.has(path)) return this.views.get(path);
    this.views.set(path, undefined);
    this.conn
      .sendMessagePromise({ type: "lovelace/config", url_path: path === "lovelace" ? null : path })
      .then((c) => c?.views || [], () => [])
      .then((v) => {
        this.views.set(path, v);
        this.changed();
      });
    return undefined;
  }
}
export const core = new Core();

/* ---- drawing helpers shared by all places ---- */

export function applyStyle(host, cfg, enabled = true) {
  const s = cfg.style;
  for (const k of ["shape", "fill", "active", "hover", "icon", "open", "back", "motion"]) {
    if (enabled) host.setAttribute(`data-ss-${k}`, s[k]);
    else host.removeAttribute(`data-ss-${k}`);
  }
  const set = (n, v) => (v && enabled ? host.style.setProperty(n, v) : host.style.removeProperty(n));
  const c2 = s.c1 && (s.c2 || shift(s.c1));
  set("--ss-s1", s.c1);
  set("--ss-s2", c2);
  const f = s.c1 ? paint(s.c1, c2) : {};
  set("--ss-sf1", f.f1);
  set("--ss-sf2", f.f2);
  set("--ss-sink", f.ink);
}

export function addStyles(root, css) {
  if (root.querySelector("style[data-ss]")) return;
  const el = document.createElement("style");
  el.dataset.ss = "";
  el.textContent = css;
  root.appendChild(el);
}

// One icon: a picture from the color library, or a Home Assistant icon. slot is for the sidebar's own rows.
// rest: the device behind it is off. In cls, "plays" means that a moving icon does not wait to be pointed at.
export const iconUrl = (file) => `/navstudio/icons/${file}?v=${ICONS_V}`;
const calm = matchMedia("(prefers-reduced-motion:reduce)");
export function ico(name, cls = "", slot = nothing, rest = false) {
  const file = colorFile(name);
  if (!file) return html`<ha-icon class=${cls} slot=${slot} .icon=${name}></ha-icon>`;
  const moving = /^(weather|living|neon)\//.test(file);
  const style = core.active?.style;
  const own = /^(living|neon)\//.test(file);
  const off = own && rest && style?.restIcons;
  const still = moving && (off || calm.matches || style?.motion !== "full");
  // "Where you point": the still picture shows, and the row swaps in the moving one.
  const wait = own && !still && style.play === "point" && !cls.includes("plays");
  const url = (quiet) => iconUrl(`${file}${quiet ? ".still" : ""}.svg`);
  return html`<img class=${`ss-pic ${cls} ${off ? "rest" : ""}`} slot=${slot} style=${wait ? `--ss-go:url("${url(false)}")` : nothing} src=${url(still || wait)} alt="" draggable="false" />`;
}

const DROPS = [4, 13, 22, 31, 41, 52, 61, 70, 79, 88, 95];
export function weatherLayer(hass, id) {
  const kind = id && sky(hass.states[id]?.state);
  if (!kind) return null;
  return html`<div class=${`ss-wx ${kind}`}>
    ${DROPS.map((x, i) => html`<i style=${`left:${x}%;top:${/night|cloud|fog/.test(kind) ? (i * 37) % 80 : 0}%;animation-delay:-${((i * 0.73) % 3.4) * (/cloud|fog/.test(kind) ? 8 : 1)}s`}></i>`)}
  </div>`;
}

export const badgeEl = (b, extra = "") => (b ? html`<span class=${`ss-badge ${b.dot ? "dot" : ""} ${extra}`}>${b.text ?? nothing}</span>` : nothing);

// What an entry shows right now. `kids` lets a folded group speak for what is inside it.
export function live(hass, it, kids = []) {
  const alarm = [it, ...kids].find((x) => isAlert(hass.states, x.alert))?.alert;
  const wx = it.weather ? weatherLayer(hass, it.weather) : null;
  return { alarm, wx, badge: badgeOf(hass.states, it.badge || it.weather), rest: isResting(hass.states, it.badge) };
}

export const rowStyle = (it, parent, l, n) => `${colorVars(it, parent)}${l?.alarm ? `--ss-al:${l.alarm.color};` : ""}--n:${n}`;

/* ---- the pop-up menu: sub-tabs of a dashboard, and groups while the menu shows icons only ---- */

class Fly extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: "open" });
    addStyles(root, FLY_CSS);
    this.box = document.createElement("div");
    this.box.className = "fly";
    this.box.setAttribute("popover", "auto");
    root.appendChild(this.box);
    this.box.addEventListener("toggle", (e) => {
      if (e.newState === "closed") {
        this.closedAt = performance.now();
        this.closedId = this.id2;
        this.id2 = null;
        this.onclosed?.();
      }
    });
    this.box.addEventListener("click", (e) => {
      if (e.composedPath().some((n) => n.localName === "a")) this.hide();
    });
    this.box.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const all = [...this.box.querySelectorAll("a")];
      const i = all.indexOf(root.activeElement);
      e.preventDefault();
      all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length]?.focus();
    });
  }

  hide() {
    if (this.box?.matches(":popover-open")) this.box.hidePopover();
  }

  toggle(id, anchor, group, entries, side, onclosed) {
    // The press that closes an open menu must not open it again.
    if (this.closedId === id && performance.now() - this.closedAt < 250) return false;
    this.onclosed = onclosed;
    applyStyle(this, core.active);
    this.box.style.cssText = colorVars(group);
    render(
      html`<h3>${group.name}</h3>
        ${entries.map((e, n) => html`<div class=${`ss-row ${e.active ? "act" : ""} ${e.live.alarm ? "alert" : ""}`} style=${rowStyle(e.it, group, e.live, n)} @pointermove=${spot}>
          <div class="ss-fx"></div>
          <a class="ss-main ss-tb" href=${e.href} target=${e.target || nothing} rel=${e.target ? "noreferrer" : nothing} aria-current=${e.active ? "page" : nothing}>
            ${e.icon ? ico(e.icon, "ss-ic", undefined, e.live.rest) : nothing}<span class="t">${e.title}</span>${badgeEl(e.live.badge)}
          </a></div>`)}`,
      this.box
    );
    this.box.showPopover();
    this.id2 = id;
    const a = anchor.getBoundingClientRect(), b = this.box.getBoundingClientRect(), m = 8;
    const x = side === "right" ? a.right + m : a.left;
    const y = side === "right" ? a.top : a.bottom + 4;
    this.box.style.left = `${Math.max(m, Math.min(x, innerWidth - b.width - m))}px`;
    this.box.style.top = `${Math.max(m, Math.min(y, innerHeight - b.height - m))}px`;
    this.box.querySelector("a")?.focus({ preventScroll: true });
    return true;
  }
}
customElements.get("navstudio-menu") || customElements.define("navstudio-menu", Fly);

export function fly() {
  const root = homeAssistant().shadowRoot;
  let el = root.querySelector("navstudio-menu");
  if (!el) root.appendChild((el = document.createElement("navstudio-menu")));
  return el;
}

// Tells the "spotlight" effect where the mouse is.
export function spot(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export const copy = clone;
