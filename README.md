# INKLOP — End-to-End Financial Business Intelligence Architecture

A static portfolio case study built with HTML, CSS, JavaScript, Three.js, GSAP and Chart.js. It is designed for GitHub Pages and does not require a build step.

## Project structure

```text
inklop-portfolio/
├── index.html       # Page structure and project content
├── styles.css       # Visual system, responsive layout and effects
├── app.js           # Three.js scene, charts, DAX tabs and interactions
├── README.md        # Setup and publishing instructions
└── assets/          # Add approved screenshots and diagrams here
```

## Run locally

Because `app.js` uses JavaScript modules, run the folder through a local static server rather than opening `index.html` directly.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish to GitHub Pages

1. Open the repository `almanzavictor63-ship-it.github.io`.
2. Upload `index.html`, `styles.css`, `app.js` and `README.md` to the repository root.
3. Commit the changes to the `main` branch.
4. In **Settings → Pages**, confirm deployment from the `main` branch and `/ (root)`.
5. Wait for the Pages deployment to finish, then open:

   `https://almanzavictor63-ship-it.github.io/`

## Before public release

- Replace the illustrative monthly chart values with verified figures from the Power BI report.
- Confirm whether the Power BI semantic model reads directly from S3 or through another intermediate layer. The current page explicitly distinguishes the documented PostgreSQL-to-S3 pipeline from the Power BI reporting layer.
- Validate the management definitions of `Net Burn / Superávit Operativo` and `EBITDA USD`. The expressions currently reproduce the formulas supplied in the project notes; they may not be equivalent to accounting-standard EBITDA.
- Add only screenshots that have been cleared for public use. Blur or remove client, creator, account and transaction identifiers.
- Do not publish database credentials, AWS keys, private URLs, tokens, personal data or internal-only operational information.
- Add an author contact or LinkedIn link only after confirming the exact URL.

## External libraries

- Three.js 0.160.0 (3D scene)
- Chart.js 4.4.1 (interactive charts)
- GSAP 3.12.5 + ScrollTrigger (scroll animations)
- Google Fonts: Manrope and DM Mono

The page uses CDN-hosted libraries. An internet connection is required for those effects and fonts to load.
