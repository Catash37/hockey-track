# Hockey Track v1
Static PWA, no dependencies or API keys. Serve with HTTPS for installation and offline support. Local data is per browser/origin; export backups frequently. No authentication or cloud sync. Do not use exposure ratios as medical clearance or readiness scores.

## Local test
Run `python -m http.server 8000` in this directory and open http://localhost:8000. Log a session (60 minutes, RPE 7 = 420 AU), edit it, export a backup, and test restore. Check selected week dates.

## Deploy
Create a GitHub repository, upload these files at its root, then Settings > Pages > Deploy from a branch > main / (root). Open the HTTPS URL shown by Pages. Alternatively deploy the directory as a static site on a host of your choice. On iPhone open in Safari, Share > Add to Home Screen. Open once online before offline use.

## Notes
Phase dates and targets are provisional and editable in Plan; weekly overrides take precedence. Position presets are illustrative. External metrics are optional; missing values are not zero. Match load estimate uses actual playing minutes times assumed RPE, unlike session load which uses logged duration. No historical workbook data is imported. JSON phase editing is intentionally basic. When updating cached assets, bump CACHE in sw.js. Back up before changing hosts or clearing browser data. The summary includes personal recovery notes; review before sharing.

## v1.1 update
Back up existing data in Review before replacing the files at the same hosting URL. The localStorage key is unchanged. New fields are optional; old records remain readable. Reopen the app online after deployment. Device metrics are manual entry. Zone-weighted load requires all five zone times; use consistent zone definitions. Bike work assumes average power covers the entered duration. Load shows cardiovascular totals and comparable bike session history. CSV and Markdown include the new metrics. No FIT import or personal HR competition benchmark yet.

## v1.2 upgrade
Back up your existing data from Review first. Replace all files in the existing GitHub Pages repository root, commit, and wait for deployment. The header should show V1.2. Storage key remains hockey-track-v1. If stale, hard refresh or unregister the old service worker without clearing site data. Activity tiles map to existing adherence categories; hockey Match objective selects the match category. Existing optional metrics are retained when editing. Phase editor replaces JSON. Browser testing was blocked in the build environment; verify on your device before relying on it.

## v1.3 upgrade
Back up your existing data first. Replace all app files at the same URL, including the new profiles.js. The storage key is unchanged. Library supports manual profile creation and JSON import/export. Import creates a new version; logged sessions retain a snapshot. Enter completed reps/sets, then override comparable external metrics and select their source. Profile movement counts are planned efforts, not GPS threshold counts. Unknown metrics stay blank; totals can be partial. Stimulus totals are completed profile units, not physiological load or percentages. Use consistent units within a profile. No actual prescribed profiles are bundled.

Example import (illustrative, not a prescription):
```json
{"name":"Example linear drill","modality":"Run","objective":"Acceleration","drills":[{"name":"20 m acceleration","reps":6,"metrics":{"distance":20,"acc":1,"cod":0}}]}
```
Strength drill metrics can include lowerSets, upperSets, heavySets, powerSets, eccSets, contacts; muscles maps named groups to 0–3; stimulus is Strength, Hypertrophy, Power or Stability / mobility; patterns is an array of movement labels from the editor. All metrics are per completed unit. No automatic safety or readiness score.

## v1.5 upgrade
Export a fresh backup from v1.4. Replace application files on GitHub Pages, including extras.js. No SQL migration needed; existing account/cache keys and training_state schema are unchanged. Refresh both devices. Library > Add standard bike presets adds missing profiles and enriches matching original bike profiles with planned duration. Schedule supports multiple activities per day, rest markers, move and log actions. Review includes daily recovery and extended Markdown exports. Conflict resolution remains backup-and-reload, not automatic merging. Test on both devices before relying on the upgrade.

## v1.5.1
Australian display dates, known DBSP zero estimates, legacy bike profile completed interval estimates, and reusable weekly preset (save a planned week, apply once per selected week). No database changes. Historical snapshots are unchanged.

## v1.6 visual refresh
Replace all files in the existing GitHub Pages repository (including new refresh.js). Back up from More > Review first. No SQL changes; cloud.js and setup.sql are unchanged. Home dashboard preferences and dark mode are local to each device. More contains Library, Review and Compete. Calendar defaults to a selected day; Show full week restores the full list. Muscle map shows maximum recorded profile rating, not measured fatigue. Demand matrix highlights known nonzero counts without claiming comparable intensity thresholds. Performance prescription and FIT import are deferred. JavaScript syntax checked; live browser and cloud acceptance tests remain required.

## v1.6.1
Floating daily recovery shortcut on all non-logging screens. Opens today’s recovery form; existing entries are prefilled, including when changing dates. Completed check-ins show a quieter Review today button. No data schema or cloud changes.
