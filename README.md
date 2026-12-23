# Kids Piano: kidspiano.brainstormslab.com

A full-screen piano for small children: eight big color keys, a character on each, three sounds, and songs to follow with a star. English or Spanish, chosen from the browser language (`?lang=en` or `?lang=es` forces one).

## Architecture (static, about $0/month)

Browser → CloudFront (HTTPS, Origin Access Control) → private S3 bucket `kidspiano-brainstormslab-com` (ca-central-1). DNS is in the Route 53 zone brainstormslab.com.

| Deploy detail | Value |
| --- | --- |
| GitHub repo | `brainstormslab/KidsPiano` |
| S3 bucket | `kidspiano-brainstormslab-com` (ca-central-1) |
| CloudFront ID | `E2HWRZQODZ0LJN` (d1kbonzge94qrz.cloudfront.net) |
| Build step | none |

No server, no database, no build step. Sounds are made in the browser, so there are no audio files. The chosen sound and note names stay in the visitor's `localStorage`. Visits are counted with the shared Umami site. Feedback goes through the FeatureGap widget (site "Kids Piano", key `d2a76fb1135a`), which is why the CSP allows `cdn.feature-gap.com`, `api.feature-gap.com` and inline styles.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page and control bar |
| `assets/piano.js` | Words (EN/ES), keys and characters, sounds, songs, touch handling |
| `assets/style.css` | All styles. Keys turn into wide bars when the screen is upright |
| `assets/manifest.json`, `assets/icons/` | "Add to Home Screen" support |
| `assets/baloo2-800.woff2` | Baloo 2 font, hosted here (license in `baloo2-OFL.txt`) |
| `og/kidspiano.png` | Share picture |
| `tools/check.py` | Tests: chords, sliding, keyboard, a whole song, layout at five sizes, accessibility |

## Add a song

In `assets/piano.js`, add the notes to `TUNES` (0 = low C to 7 = high C) and its title to `songs` in both languages, in the same position. Use traditional or public-domain tunes only.

## Deploy

1. `python3 tools/check.py path/to/axe.min.js` must end with `ALL GOOD`.
2. Commit and push to `main`.
3. Upload `index.html`, `robots.txt`, `sitemap.xml`, `assets/*` and `og/*` to the same keys with the right `Content-Type` and `Cache-Control: public, max-age=300`.
4. Invalidate `/*` in CloudFront.

## Accessibility

Target: WCAG 2.2 AA. Keys are real buttons with names, everything works by keyboard, notes differ by letter, shape and color, the next song note is announced, and motion stops when the device asks for reduced motion. Not yet done: a manual pass with VoiceOver or TalkBack.

## Tasks an AI can pick up

- [ ] Automatic deploy from GitHub Actions on push to `main`, like kidsmanuals
- [ ] Add Kids Piano to the brainstormslab.com hub
- [ ] Work offline (service worker)
- [ ] Two more songs from the public domain
