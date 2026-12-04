# Offline bulletin requirements

1. After a successful visit over localhost or HTTPS, the board shell must open during a network outage.
2. The board must distinguish dated onboarded sample announcements and locally entered reports. Saved reports never change the fixture's official service status.
3. The user can filter by all entries, verified announcements, or reports. The empty list is explicitly described.
4. The user can record a location, an affected service, and up to 240 characters of detail. A successful save survives refresh.
5. Network status and browser storage failures must be reported in the interface without claiming data was transmitted.
6. The theme must remain readable on small screens by keyboard and touch, and honor reduced-motion preferences.
