"""NavStudio: groups, sub-tabs and effects for the sidebar and dashboard tabs.

All the work happens in the browser module next to this file. Layouts are kept in
Home Assistant's own per-user frontend storage, so nothing is stored here.
"""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

DOMAIN = "navstudio"
FILE = Path(__file__).parent / "frontend" / "navstudio.js"
URL = "/navstudio/navstudio.js"


def _fingerprint() -> str:
    """Return a short hash of the module, so browsers never run an old copy."""
    return hashlib.sha256(FILE.read_bytes()).hexdigest()[:12]


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Serve the module and load it on every page."""
    data = hass.data.setdefault(DOMAIN, {})
    if "served" not in data:
        await hass.http.async_register_static_paths(
            [StaticPathConfig(URL, str(FILE), False)]
        )
        data["served"] = True
    data["url"] = f"{URL}?v={await hass.async_add_executor_job(_fingerprint)}"
    add_extra_js_url(hass, data["url"])
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Stop loading the module. The normal sidebar is back after a page refresh."""
    remove_extra_js_url(hass, hass.data[DOMAIN].pop("url"))
    return True
