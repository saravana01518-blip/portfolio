# Saravanaperumal S — Portfolio

A responsive, single-page portfolio built with plain HTML, CSS and JavaScript. The visual style is adapted from the *Black Brown Modern Creative Portfolio Presentation* reference.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```powershell
npx serve .
```

Then visit the URL shown in the terminal.

## Files

| File | Purpose |
|---|---|
| `index.html` | All page content and section markup |
| `styles.css` | Theme, layouts, responsive rules, animations |
| `script.js` | Mobile navigation, scroll reveals, counters, active nav link, scroll progress, back-to-top, copy email |
| `assets/profile.jpg` | Profile portrait |
| `assets/logo.png` | Logo and browser tab icon |
| `assets/noise.svg` | Subtle background texture |
| `resume.pdf` | Résumé linked by the Download résumé button |
| `portfolio-reference.pdf` | Design reference (not loaded by the page) |
| `serve.js` | Small local static server used during development |

## Editing content

All content lives directly in `index.html`. Update the text in the relevant `<section>` and keep the section `id` values intact so navigation links keep working.

### Project links

The three project cards currently end with a disabled **“Case study coming soon”** button. Replace each button with a real demo or repository link when one is available:

- `TNPSC Master`
- `Sage Business Cloud Connector`
- `Share Food Share Love`

## Deploying

This is a static site — no build step. You can:

- Push the folder to GitHub and enable **GitHub Pages** (branch `main`, root folder).
- Drag and drop the folder into **Netlify Drop**.
- Import the repo on **Vercel** with framework set to "Other".

## Notes

- Layout breakpoints: 640px, 900px (inline navigation), 1120px.
- Animations respect `prefers-reduced-motion`.
- No external libraries, fonts or network requests are required at runtime.
