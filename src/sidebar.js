import { html, nothing } from "lit";
import { addStyles, applyStyle, badgeEl, CHEV, core, fly, here, ico, live, rowStyle, spot } from "./core.js";
import { FIXED, keyOf, placed, safeUrl, viewIcon, viewKey, viewName, viewShown } from "./model.js";
import { SIDEBAR_CSS } from "./styles.js";
import { openStudio } from "./studio.js";

const BUILT_IN = {
  calendar: "mdi:calendar", energy: "mdi:lightning-bolt", history: "mdi:chart-box", logbook: "mdi:format-list-bulleted-type",
  map: "mdi:map", "media-browser": "mdi:play-box-multiple", todo: "mdi:clipboard-list", home: "mdi:home", lovelace: "mdi:view-dashboard",
};
const PALETTE = "M17.5,12A1.5,1.5 0 0,1 16,10.5A1.5,1.5 0 0,1 17.5,9A1.5,1.5 0 0,1 19,10.5A1.5,1.5 0 0,1 17.5,12M14.5,8A1.5,1.5 0 0,1 13,6.5A1.5,1.5 0 0,1 14.5,5A1.5,1.5 0 0,1 16,6.5A1.5,1.5 0 0,1 14.5,8M9.5,8A1.5,1.5 0 0,1 8,6.5A1.5,1.5 0 0,1 9.5,5A1.5,1.5 0 0,1 11,6.5A1.5,1.5 0 0,1 9.5,8M6.5,12A1.5,1.5 0 0,1 5,10.5A1.5,1.5 0 0,1 6.5,9A1.5,1.5 0 0,1 8,10.5A1.5,1.5 0 0,1 6.5,12M12,3A9,9 0 0,0 3,12A9,9 0 0,0 12,21A1.5,1.5 0 0,0 13.5,19.5C13.5,19.11 13.35,18.76 13.11,18.5C12.88,18.23 12.73,17.88 12.73,17.5A1.5,1.5 0 0,1 14.23,16H16A5,5 0 0,0 21,11C21,6.58 16.97,3 12,3Z";

export const panelTitle = (hass, p) => hass.localize(`panel.${p.title}`) || p.title || p.url_path;
export const panelIcon = (p) => p.icon || BUILT_IN[p.url_path] || "mdi:view-dashboard-outline";
export const isDashboard = (p) => p?.component_name === "lovelace";

let query = "";

// Every panel that could be in the menu: what Home Assistant shows, and what the person asked for.
export function usable(hass, path, cfg, native) {
  const p = hass.panels[path];
  return !!p && !!p.title && !FIXED.includes(path) && !cfg.hidden.includes(path) && (native.has(path) || cfg.force.includes(path));
}

function childrenOfDash(hass, path) {
  const views = core.viewsOf(path) || [];
  const at = here();
  const shown = views.map((v, i) => ({ v, i })).filter(({ v }) => viewShown(v, hass.user?.id));
  if (shown.length < 2) return [];
  const tabs = core.active.dash[path]?.groups || [];
  return shown.map(({ v, i }) => {
    const href = `/${path}/${v.path || i}`;
    const g = tabs.find((x) => x.views.includes(viewKey(v, i)));
    return {
      key: `v:${href}`, href, title: viewName(core.active.dash[path], v, i), icon: viewIcon(core.active.dash[path], v, i) || "mdi:circle-small", kids: [],
      it: { c1: g?.c1, c2: g?.c2 }, active: at === href || (at === `/${path}` && i === shown[0].i),
    };
  });
}

function entryOf(hass, it, cfg, native, selected) {
  if (it.t === "link") {
    // Checked again here, because the live preview shows an address while it is being typed.
    const url = safeUrl(it.url);
    if (!url) return null;
    const inside = url.startsWith("/");
    return { key: keyOf(it), it, title: it.name || url, icon: it.icon || "mdi:link-variant", href: url, target: !inside || it.newTab ? "_blank" : null, active: inside && here() === url.split("?")[0].replace(/\/+$/, ""), kids: [] };
  }
  if (!usable(hass, it.path, cfg, native)) return null;
  const p = hass.panels[it.path];
  const kids = it.views && isDashboard(p) ? childrenOfDash(hass, it.path) : [];
  return { key: keyOf(it), id: `sidebar-panel-${it.path}`, it, title: it.name || panelTitle(hass, p), icon: it.icon || panelIcon(p), href: `/${it.path}`, active: selected === it.path, kids };
}

export function tree(hass, cfg, panels, selected) {
  const native = new Set(panels.map((p) => p.url_path));
  const done = placed(cfg);
  const items = [...cfg.items, ...panels.filter((p) => !done.has(p.url_path)).map((p) => ({ t: "page", path: p.url_path }))];
  return items
    .map((it) => {
      if (it.t !== "group") return entryOf(hass, it, cfg, native, selected);
      const kids = it.items.map((c) => entryOf(hass, c, cfg, native, selected)).filter(Boolean);
      return { key: keyOf(it), it, title: it.name || "Group", icon: it.icon || "mdi:folder-outline", group: true, kids };
    })
    .filter(Boolean);
}

const flat = (e) => [e, ...e.kids.flatMap(flat)];

function filterTree(list, q) {
  return list
    .map((e) => {
      if (e.title.toLowerCase().includes(q)) return e;
      const kids = filterTree(e.kids, q);
      return kids.length ? { ...e, kids } : null;
    })
    .filter(Boolean);
}

export function renderPanels(sb, panels, selected) {
  const { hass } = sb;
  sb._ssNative = panels.map((p) => p.url_path);
  const cfg = core.active;
  const rail = !sb.alwaysExpand;
  let list = tree(hass, cfg, panels, selected);
  const q = cfg.opts.search && !rail ? query.trim().toLowerCase() : "";
  if (q) list = filterTree(list, q);
  const tops = list.filter((e) => e.kids.length).map((e) => e.key);

  const row = (e, parent, n, shut) => {
    const has = e.group || e.kids.length > 0;
    const open = has && !rail && (!!q || !!core.open[e.key]);
    const inner = e.kids.flatMap(flat);
    const l = live(hass, e.it, open ? [] : inner.map((k) => k.it));
    const inside = inner.some((k) => k.active);
    // A dashboard whose page is listed below it steps back, so only one row looks open.
    const act = e.active && !(open && inside);
    const cls = `ss-row ${e.group ? "hdr" : ""} ${act ? "act" : ""} ${has && !open && inside && !act ? "has" : ""} ${l.alarm ? "alert" : ""} ${l.wx ? "wx" : ""} ${cfg.style.tintIcons && (e.it.c1 || parent?.c1) ? "tinted" : ""}`;
    const toggle = (ev) => {
      if (rail) {
        const box = ev.currentTarget.closest(".ss-row");
        const menu = e.kids.flatMap((k) => (k.kids.length ? [k, ...k.kids] : [k])).map((k) => ({ ...k, live: live(hass, k.it) }));
        fly().toggle(e.key, box, { ...e.it, name: e.title }, menu, "right");
        return;
      }
      core.toggle(e.key, parent ? [] : tops);
    };
    const id = e.id || `ss-${e.key.replace(/[^a-z0-9]/gi, "-")}`;
    const main = html`<ha-list-item-button
        id=${id}
        class=${`ss-main ${act ? "selected" : ""}`}
        .href=${e.group ? undefined : e.href}
        .target=${e.target || undefined}
        .rel=${e.target ? "noreferrer" : undefined}
        .disabled=${shut}
        aria-expanded=${has ? String(open) : nothing}
        aria-current=${act ? "page" : nothing}
        @click=${e.group ? toggle : nothing}
      >
        ${ico(e.icon, "ss-ic", "start", l.rest)}
        <span class="item-text" slot="headline">${e.title}</span>
        <div class="ss-end" slot="end">
          ${badgeEl(l.badge)}
          ${e.group && !open && cfg.opts.counts && !l.badge ? html`<span class="ss-count">${e.kids.length}</span>` : nothing}
          ${e.group
            ? html`<span class=${`ss-chev ${open ? "open" : ""}`}>${CHEV}</span>`
            : has
              ? html`<button class=${`ss-chev ${open ? "open" : ""}`} ?disabled=${shut} aria-label=${`Show the pages of ${e.title}`} aria-expanded=${String(open)} @click=${(ev) => { ev.preventDefault(); ev.stopPropagation(); toggle(ev); }} @keydown=${(ev) => ev.stopPropagation()}>${CHEV}</button>`
              : nothing}
        </div>
      </ha-list-item-button>`;
    return html`<div class="ss-item" style=${`--n:${n}`}>
      <div class=${cls} style=${rowStyle(e.it, parent, l, n)} @pointermove=${spot}>
        <div class="ss-fx">${l.wx || nothing}</div>
        ${main}${badgeEl(l.badge, "ss-rail")}
      </div>
      ${rail && !e.group ? html`<ha-tooltip for=${id} show-delay="0" hide-delay="0" placement="right">${e.title}</ha-tooltip>` : nothing}
      ${has && !rail
        ? html`<div class=${`ss-body ${open ? "open" : ""}`} style=${rowStyle(e.it, parent, null, 0)}><div class="ss-in">
            ${e.kids.map((k, i) => row(k, e.it.c1 ? e.it : parent, i, shut || !open))}
          </div></div>`
        : nothing}
    </div>`;
  };

  const stop = (ev) => ev.stopPropagation();
  return html`
    ${cfg.opts.search && !rail
      ? html`<div class="ss-search"><input type="search" placeholder="Search the menu" aria-label="Search the menu" .value=${query} @keydown=${stop} @input=${(ev) => { query = ev.target.value; core.changed(); }} /></div>`
      : nothing}
    ${list.map((e, n) => row(e, null, n, false))}
  `;
}

export function afterUpdate(sb) {
  const root = sb.shadowRoot;
  addStyles(root, SIDEBAR_CSS);
  applyStyle(sb, core.active);
  const menu = root.querySelector(".menu");
  if (menu && !menu.querySelector(".ss-studio")) {
    const b = document.createElement("button");
    b.className = "ss-studio";
    b.title = "NavStudio";
    b.setAttribute("aria-label", "Open NavStudio");
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PALETTE}"/></svg>`;
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      openStudio(sb);
    });
    // Home Assistant watches this bar for a long press and cancels every touch on it, so the
    // button would never get its click. Keep touches on the button to itself.
    for (const t of ["touchstart", "touchend", "touchcancel"]) b.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
    menu.appendChild(b);
  }
}
