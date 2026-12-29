import { core, getHass, homeAssistant } from "./core.js";
import { afterUpdate, renderPanels } from "./sidebar.js";
import { clean, syncTabs } from "./tabs.js";
import { watchTickers } from "./tickers.js";

const off = new URLSearchParams(location.search).get("navstudio") === "off";
const status = (window.navStudio = { sidebar: "waiting", tabs: "waiting" });

// Something failed: say so once, and let Home Assistant draw its normal menu.
function fail(where, err) {
  if (status[where] !== "failed") console.error(`NavStudio: ${where} switched off, the normal one is back`, err);
  status[where] = "failed";
}

const alive = new Set();
const track = (el) => {
  for (const x of alive) if (!x.isConnected) alive.delete(x);
  alive.add(el);
};

core.listeners.add(() => {
  for (const el of alive) {
    el._ssDirty = true;
    el.requestUpdate();
  }
});
const moved = () => {
  for (const el of alive) {
    el._ssDirty = true;
    el.requestUpdate();
  }
};

function patchSidebar(cls) {
  const p = cls.prototype;
  if (!customElements.get("ha-list-item-button") || typeof p._renderPanels !== "function" || typeof p.shouldUpdate !== "function") {
    fail("sidebar", "this Home Assistant version builds its menu differently");
    return;
  }
  const { _renderPanels: draw, shouldUpdate: should, updated } = p;
  p._renderPanels = function (panels, selected) {
    if (this.hass) core.connect(this.hass);
    // Home Assistant also calls this for an empty lower list.
    if (!core.active || status.sidebar === "failed" || (!panels.length && this._ssDrawn)) return draw.call(this, panels, selected);
    try {
      this._ssDrawn = true;
      return renderPanels(this, panels, selected);
    } catch (err) {
      fail("sidebar", err);
      return draw.call(this, panels, selected);
    }
  };
  p.shouldUpdate = function (changed) {
    this._ssDrawn = false;
    if (this._ssDirty) {
      this._ssDirty = false;
      return true;
    }
    return should.call(this, changed);
  };
  p.updated = function (changed) {
    updated?.call(this, changed);
    track(this);
    if (!core.active || status.sidebar === "failed") return;
    try {
      afterUpdate(this);
    } catch (err) {
      fail("sidebar", err);
      moved(); // draw the normal menu right away
    }
  };
  status.sidebar = "on";
}

function patchTabs(cls) {
  const p = cls.prototype;
  const { updated } = p;
  p.updated = function (changed) {
    updated?.call(this, changed);
    track(this);
    if (status.tabs === "failed") return;
    try {
      syncTabs(this);
    } catch (err) {
      fail("tabs", err);
      if (this.shadowRoot) clean(this.shadowRoot); // show the tabs that were hidden
    }
  };
  status.tabs = "on";
}

function find(root, tag) {
  for (const el of root?.querySelectorAll("*") || []) {
    if (el.localName === tag) return el;
    const hit = el.shadowRoot && find(el.shadowRoot, tag);
    if (hit) return hit;
  }
  return null;
}

if (off || status.loaded) {
  status.sidebar = status.tabs = "off";
} else {
  for (const [tag, patch] of [["ha-sidebar", patchSidebar], ["hui-root", patchTabs]]) {
    customElements.whenDefined(tag).then(() => {
      patch(customElements.get(tag));
      // One that was drawn before this file arrived.
      const el = find(homeAssistant()?.shadowRoot, tag);
      if (el && getHass()) {
        core.connect(getHass());
        track(el);
        el._ssDirty = true;
        el.requestUpdate();
      }
    });
  }
  watchTickers();
  window.addEventListener("location-changed", moved);
  window.addEventListener("popstate", moved);
}
