# Harsh Pal — Build What Matters

A responsive, cinematic personal portfolio using HTML, CSS and JavaScript.
No build, npm install, accounts or API keys are required.

## Preview

Extract the ZIP and open `index.html` in your browser. A local HTTP server
is recommended for testing clipboard and fetch features:
```sh
python -m http.server 8000
```
Then open http://localhost:8000.

## Publish on GitHub Pages

1. Create a **new** public repository named `harshpal130.github.io` (or choose
   your own portfolio repository). Do not replace the existing GitHub profile
   README repository.
2. Upload `index.html`, `styles.css`, `script.js`, `interactive.js`, and the entire `assets/`
   folder to the root of the repository, preserving paths.
3. Open Settings → Pages. Under Build and deployment choose Deploy from a
   branch, then main and / (root), and save.
4. When GitHub Pages finishes, open https://harshpal130.github.io/ (for the
   user-site repository) or the Pages URL displayed in Settings.

## Customize

- `index.html`: content, links, featured projects and sections
- `styles.css`: theme, layout, animation and responsive styles
- `script.js`: DOM-based build choreography, automatic build tour, navigation, copy-email and live
  public GitHub statistics. The GitHub API can be rate-limited or blocked;
  the site shows an honest fallback instead of making up statistics.
- `assets/`: responsive AI-edited formal portrait (previous approved likeness, subtle CSS color grading, and soft scene blending), compressed WOFF fonts, downloadable resume (phone removed for public
  sharing), fonts and their licenses, favicon

Review all public contact information and links before publishing. The
agent cursors are real DOM-based visual effects that select and reveal actual page elements. They simulate a collaborative build session; no AI agents or API keys are required. Click Play build to run a slower, eased cinematic scrolling tour. The animated sections use clocked scrolling, staged reveal, and off-screen animation pausing. Build FX toggles the effect. Reduced-motion preferences disable the animations.

## Interactive skill constellation and contact form

- `interactive.js` powers the moving skill network with cursor attraction, hover/tap details, mouse dragging, pause/resume, viewport-aware motion and reduced-motion support. Skill descriptions are based on the actual resume/projects; no invented competence percentages.
- The contact form uses a mailto draft addressed to Harsh's supplied email. It does **not** send messages from the website or store personal information. The visitor sends the draft in their own mail application, or can copy the formatted message. A direct submission service can be added if a provider is configured.
