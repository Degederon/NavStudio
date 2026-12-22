"""One-click setup for NavStudio."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

DOMAIN = "navstudio"


class NavStudioConfigFlow(ConfigFlow, domain=DOMAIN):
    """Ask for a single confirmation. Everything else is set in the browser."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Create the entry once the person confirms."""
        if user_input is not None:
            return self.async_create_entry(title="NavStudio", data={})
        return self.async_show_form(step_id="user")
