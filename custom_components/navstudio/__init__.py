"""NavStudio: groups, sub-tabs and effects for the sidebar and dashboard tabs.

All the work happens in the browser module next to this file. Layouts are kept in
Home Assistant's own per-user frontend storage, so nothing is stored here.
"""

from __future__ import annotations

import hashlib
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

from aiohttp import web

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

DOMAIN = "navstudio"
FILE = Path(__file__).parent / "frontend" / "navstudio.js"
ICONS = Path(__file__).parent / "frontend" / "icons.zip"
URL = "/navstudio/navstudio.js"


class IconView(HomeAssistantView):
    """Hand out the color icons.

    An <img> cannot send a login, so this is open, like Home Assistant's own static
    files. It only serves pictures that ship with this integration, by exact name from
    a fixed list. Nothing here comes from the user or the home.
    """

    url = "/navstudio/icons/{name:.+}"
    name = "navstudio:icons"
    requires_auth = False

    def __init__(self, data: bytes) -> None:
        """Keep the library in memory, still compressed."""
        self._zip = ZipFile(BytesIO(data))
        self._names = set(self._zip.namelist())

    async def get(self, request: web.Request, name: str) -> web.Response:
        """Return one icon, or the search index."""
        if name not in self._names:
            return web.Response(status=404)
        index = name.endswith(".json")
        response = web.Response(
            body=self._zip.read(name),
            content_type="application/json" if index else "image/svg+xml",
            headers={
                "Cache-Control": "public, max-age=2678400",
                "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
                "X-Content-Type-Options": "nosniff",
            },
        )
        if index:
            response.enable_compression()
        return response


def _load_icons() -> IconView:
    """Read the icon library from disk."""
    return IconView(ICONS.read_bytes())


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
        hass.http.register_view(await hass.async_add_executor_job(_load_icons))
        data["served"] = True
    data["url"] = f"{URL}?v={await hass.async_add_executor_job(_fingerprint)}"
    add_extra_js_url(hass, data["url"])
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Stop loading the module. The normal sidebar is back after a page refresh."""
    remove_extra_js_url(hass, hass.data[DOMAIN].pop("url"))
    return True
