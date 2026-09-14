# dsh-skill-manager

Installable package for the [dsh-skill-manager workspace](../../README.md). Installation, Host adaptation and removal run from the workspace scripts; the package identity and Bundle row are unchanged. See the [intent map](../../.intent/state/STATE.md).

Settings and `/skills` write the same disabled-name table. Disabled names are unavailable to both model and user invocation across every registered source; clearing a name restores provider policy. The management list retains source, provider, and optional file path for same-name candidates across global and scoped layers. `/skills enable <name>` and `/skills disable <name>` also accept valid names that are not currently discovered.

The blank-session Hero control records the newest initial-catalog preference until a turn starts. Its projection suppresses publication only before the first step; later steps may publish normally. The plugin registers through `conversation.hero.controls` and mounts only its own generated Remote contribution. Its optional preference events remain readable after uninstall.
