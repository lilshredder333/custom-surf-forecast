# ISLA — Mallorca Surf Atlas

A static, GitHub Pages-friendly surf dashboard for saving personal surf spots around Mallorca.

- Interactive Mallorca map (Leaflet + OpenStreetMap).
- Add spots by coordinates or map pin; edit, delete, favourite, filter and search.
- Spots and profile persist in this browser using localStorage (no account/backend).
- Coordinate-based hourly wave, swell and wind forecast using Open-Meteo Marine + Forecast APIs.
- 24-hour wave-height chart; Windy deep-link for each coordinate.
- Nearby SOCIB SIRENA beach-monitoring still images where available, plus links to public webcam directories.
- Responsive desktop/mobile layout.

## Run locally
No build step or package install is required. Run `npm run serve`, then open http://localhost:4173. Run tests with `npm test`.

## GitHub Pages
The workflow at `.github/workflows/pages.yml` deploys the static site on pushes to `main` or `master`. In **Settings → Pages → Build and deployment**, choose **GitHub Actions** once.

## Data limitations
Open-Meteo model forecasts are coordinate-based, not surf-spot ratings. Local bathymetry, reef shape, currents and exposure can change actual conditions. SOCIB previews are still images, not continuous video. Public camera links and image embedding depend on each publisher. Always verify local conditions and hazards before entering the water.

## Attribution
Map: OpenStreetMap contributors; map library: Leaflet; forecasts: Open-Meteo; monitoring imagery: SOCIB; camera links: respective publishers.
