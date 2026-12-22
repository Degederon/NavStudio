import { html, nothing, render } from "lit";
import { addStyles, applyStyle, badgeEl, CHEV, core, fly, live, rowStyle, spot } from "./core.js";
import { viewKey, viewName, viewShown } from "./model.js";
import { TABS_CSS } from "./styles.js";

const last = new Map(); // group id -> the sub-tab opened last

export const rootUrl = (root) => root.panel?.url_path || root.route?.prefix?.replace(/^\//, "").split("/")[0] || "";

function clean(sr) {
  sr.querySelectorAll(".ss-tg").forEach((n) => n.remove());
  sr.querySelectorAll(".ss-hid").forEach((n) => n.classList.remove("ss-hid"));
  sr.querySelector(".ss-sub")?.remove();
  sr.querySelector("#view")?.style.removeProperty("--header-height");
}

// Runs after every update of Home Assistant's dashboard header. Its own tabs stay in the page and
// are only hidden, so editing a dashboard and everything else keeps working as before.
export function syncTabs(root) {
  const sr = root.shadowRoot;
  const { hass, lovelace } = root;
  if (!sr || !hass || !lovelace || root.embedded || !core.active) return;
  const cfg = core.active;
  const url = rootUrl(root);
  const dash = cfg.dash[url];
  const strip = sr.querySelector("ha-tab-group");
  if (!dash || !strip || lovelace.editMode) {
    clean(sr);
    return;
  }
  addStyles(sr, TABS_CSS);
  applyStyle(root, cfg, cfg.style.topTabs);

  const views = lovelace.config.views || [];
  const tabs = [...strip.querySelectorAll("ha-tab-group-tab")];
  const byKey = new Map(views.map((v, i) => [viewKey(v, i), { v, i }]).filter(([, x]) => viewShown(x.v, hass.user?.id)));
  const hide = new Set();
  const keep = new Set();
  let sub = null;

  for (const g of dash.groups) {
    const members = g.views.map((k) => byKey.get(k)).filter(Boolean);
    if (!members.length) continue;
    members.forEach((m) => hide.add(tabs[m.i]));
    const first = tabs[Math.min(...members.map((m) => m.i))];
    if (!first) continue;
    const cur = members.find((m) => m.i === root._curView);
    if (cur) last.set(g.id, cur.i);
    const target = members.find((m) => m.i === last.get(g.id)) || members[0];
    const href = (m) => `/${url}/${m.v.path || m.i}`;
    const l = live(hass, g);
    const entries = members.map((m) => ({ it: {}, href: href(m), title: viewName(dash, m.v, m.i), icon: m.v.icon, active: m === cur, live: {} }));

    let box = strip.querySelector(`.ss-tg[data-id="${CSS.escape(g.id)}"]`);
    if (!box) {
      box = document.createElement("div");
      box.className = "ss-tg";
      box.slot = "nav";
      box.dataset.id = g.id;
    }
    if (box.nextElementSibling !== first) first.before(box);
    keep.add(box);
    const inside = html`${g.icon ? html`<ha-icon class="ss-ic" .icon=${g.icon}></ha-icon>` : nothing}<span>${g.name || "Group"}</span>${badgeEl(l.badge)}`;
    const menu = dash.mode === "menu";
    const pop = (ev) => {
      const b = ev.currentTarget;
      if (fly().toggle(`t:${g.id}`, b, g, entries, "below", () => b.setAttribute("aria-expanded", "false"))) b.setAttribute("aria-expanded", "true");
    };
    render(
      html`<div class=${`ss-row hdr ${cur ? "act" : ""} ${l.alarm ? "alert" : ""} ${l.wx ? "wx" : ""}`} style=${rowStyle(g, null, l, 0)} @pointermove=${spot}>
        <div class="ss-fx">${l.wx || nothing}</div>
        ${menu
          ? html`<button class="ss-main ss-tb" aria-haspopup="true" aria-expanded="false" @click=${pop} @keydown=${(e) => e.stopPropagation()}>${inside}${CHEV}</button>`
          : html`<a class="ss-main ss-tb" href=${href(target)} aria-current=${cur ? "true" : nothing} @keydown=${(e) => e.stopPropagation()}>${inside}</a>`}
      </div>`,
      box
    );
    if (cur && !menu) sub = { g, entries };
  }

  tabs.forEach((t) => t.classList.toggle("ss-hid", hide.has(t)));
  strip.querySelectorAll(".ss-tg").forEach((b) => keep.has(b) || b.remove());

  let bar = sr.querySelector(".ss-sub");
  const view = sr.querySelector("#view");
  if (!sub) {
    bar?.remove();
    view?.style.removeProperty("--header-height");
    return;
  }
  if (!bar) {
    bar = document.createElement("nav");
    bar.className = "ss-sub";
    sr.querySelector(".header").appendChild(bar);
  }
  bar.setAttribute("aria-label", sub.g.name || "Sub-tabs");
  if (bar.dataset.id !== sub.g.id) {
    // A fresh element per group, so the opening animation plays.
    render(nothing, bar);
    bar.dataset.id = sub.g.id;
  }
  render(
    html`${sub.entries.map((e, n) => html`<div class=${`ss-row ${e.active ? "act" : ""}`} style=${rowStyle(sub.g, null, null, n)} @pointermove=${spot}>
      <div class="ss-fx"></div>
      <a class="ss-main ss-tb" href=${e.href} aria-current=${e.active ? "page" : nothing}>${e.icon ? html`<ha-icon class="ss-ic" .icon=${e.icon}></ha-icon>` : nothing}<span>${e.title}</span></a>
    </div>`)}`,
    bar
  );
  // The dashboard below makes room by itself: all of its sizes come from the header height.
  root.style.setProperty("--ss-hh", "var(--header-height, 56px)");
  view?.style.setProperty("--header-height", "calc(var(--ss-hh) + 46px)");
}
