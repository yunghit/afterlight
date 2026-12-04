# Afterlight

Afterlight is a prototype outage bulletin for a fictional campus. It shows a dated verified fixture, lists campus service statuses, and saves reports on the device as clearly labelled unverified entries.

From this directory run `python -m http.server 4173`, then open `http://localhost:4173`. Visit once online before testing an offline reload. The page uses static fixtures and browser storage so it needs no login or API keys. To test it, filter to My reports, log an outage, refresh, and switch the browser offline before refreshing again.

The `.kiro` folder holds the project requirements and tasks. Kiro CLI reviewed the service worker against that spec and implemented a scoped offline navigation fallback. Its output was reviewed and integrated with a version-specific cache lookup. The improved worker leaves unrelated routes alone and returns a readable `503` for a board request when the cached document is missing.
