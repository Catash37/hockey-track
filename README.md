# Hockey Track v1
Static PWA, no dependencies or API keys. Serve with HTTPS for installation and offline support. Local data is per browser/origin; export backups frequently. No authentication or cloud sync. Do not use exposure ratios as medical clearance or readiness scores.

## Local test
Run `python -m http.server 8000` in this directory and open http://localhost:8000. Log a session (60 minutes, RPE 7 = 420 AU), edit it, export a backup, and test restore. Check selected week dates.

## Deploy
Create a GitHub repository, upload these files at its root, then Settings > Pages > Deploy from a branch > main / (root). Open the HTTPS URL shown by Pages. Alternatively deploy the directory as a static site on a host of your choice. On iPhone open in Safari, Share > Add to Home Screen. Open once online before offline use.

## Notes
Phase dates and targets are provisional and editable in Plan; weekly overrides take precedence. Position presets are illustrative. External metrics are optional; missing values are not zero. Match load estimate uses actual playing minutes times assumed RPE, unlike session load which uses logged duration. No historical workbook data is imported. JSON phase editing is intentionally basic. When updating cached assets, bump CACHE in sw.js. Back up before changing hosts or clearing browser data. The summary includes personal recovery notes; review before sharing.
