import { core, homeAssistant } from "./core.js";
import { isMobile, tickerRoom } from "./model.js";

// HATickerSec docks its news tickers under every page, sized for all devices at once. On a phone
// or tablet that can leave no room for the menu, so there they get a height limit of their own.
// HATickerSec writes its sizes on the elements themselves; only an !important rule goes above them.

const mobile = isMobile(navigator);
let rules = null;
let sidebarRules = null;
let watched = null;

const dockOf = () => document.querySelector("body > hatickersec-dock");

function put(el, css) {
  if (el.textContent !== css) el.textContent = css;
}

export function fitTickers() {
  if (!mobile || !document.body) return;
  const dock = dockOf();
  if (dock && dock !== watched) {
    watched = dock;
    sizes.disconnect();
    sizes.observe(dock, { attributes: true, attributeFilter: ["style"] });
  }
  const wanted = dock && dock.style.display !== "none" ? parseFloat(dock.style.height) || 0 : 0;
  const small = core.active?.opts.smallTickers !== false;
  const h = tickerRoom(wanted, parseFloat(dock?.style.getPropertyValue("--bar-h")) || 38, window.innerHeight, small);
  if (!rules) document.head.appendChild((rules = document.createElement("style")));
  put(rules, h < wanted ? `body>hatickersec-dock{max-height:${h}px!important}html{--app-safe-area-inset-bottom:calc(${h}px + env(safe-area-inset-bottom,0px))!important}` : "");

  // HATickerSec 1.1.0 also shrinks the sidebar, which already leaves this room by itself.
  const sidebar = homeAssistant()?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-sidebar")?.shadowRoot;
  if (!sidebar) return;
  if (sidebarRules?.getRootNode() !== sidebar) sidebar.appendChild((sidebarRules = document.createElement("style")));
  put(sidebarRules, wanted ? ":host{height:100%!important}" : "");
}

const sizes = new MutationObserver(fitTickers);

export function watchTickers() {
  if (!mobile) return;
  new MutationObserver(fitTickers).observe(document.body, { childList: true });
  window.addEventListener("resize", fitTickers);
  core.listeners.add(fitTickers);
  fitTickers();
}
