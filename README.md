# Kids Piano: kidspiano.brainstormslab.com

A full-screen piano for small children: eight big color keys, a character on each, three sounds, and eight songs to follow with a star (Twinkle Twinkle, Mary Had a Little Lamb, Ode to Joy, London Bridge, Row Row Row Your Boat, When the Saints, Jingle Bells, Oh! Susanna). Next song cycles through them. English or Spanish, chosen from the browser language (`?lang=en` or `?lang=es` forces one).

## Architecture (static, about $0/month)

Browser → CloudFront (HTTPS, Origin Access Control) → private S3 bucket `kidspiano-brainstormslab-com` (ca-central-1). DNS is in the Route 53 zone brainstormslab.com.

| Deploy detail | Value |
| --- | --- |
| GitHub repo | `brainstormslab/KidsPiano` |
| S3 bucket | `kidspiano-brainstormslab-com` (ca-central-1) |
| CloudFront ID | `E2HWRZQODZ0LJN` (d1kbonzge94qrz.cloudfront.net) |
| Build step | `python3 tools/build_es.py` after any change to `index.html` (makes `es`) |

No server, no database. Sounds are made in the browser, so there are no audio files. The chosen sound and note names stay in the visitor's `localStorage`. Visits are counted with the shared Umami site. Feedback goes through the FeatureGap widget (site "Kids Piano", key `d2a76fb1135a`), which is why the CSP allows `cdn.feature-gap.com`, `api.feature-gap.com` and inline styles.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page and control bar |
| `es` | Spanish page, served at `/es` as `text/html`. Generated, so shared links show a Spanish preview |
| `assets/piano.js` | Words (EN/ES), keys and characters, sounds, songs, touch handling, sending songs |
| `assets/style.css` | All styles. Keys turn into wide bars when the screen is upright |
| `assets/manifest.json`, `assets/icons/` | "Add to Home Screen" support |
| `assets/baloo2-800.woff2` | Baloo 2 font, hosted here (license in `baloo2-OFL.txt`) |
| `og/kidspiano.png` | Share picture |
| `tools/check.py` | Tests: chords, sliding, keyboard, a whole song, layout at five sizes, accessibility |

## Add a song

In `assets/piano.js`, add the notes to `TUNES` (0 = low C to 7 = high C) and its title to `songs` in both languages, in the same position. Use traditional or public-domain tunes only. The keys are one octave of white notes, so a tune must stay between middle C and the C above it with no sharps or flats, and keep to 64 notes so a finished song still fits in a send link. `tools/check.py` checks both and plays every song.

## Sending a song

The Send button asks who it is for (cousin, sister, grandparents...) and makes a friendly message for WhatsApp, Copy or the phone's own share menu. If the child has just played three or more notes, the song goes along. Whoever opens the link hears the piano play it, then is invited to send one back.

- The song lives in the link: `#s=` plus two characters per note (key 0-7, pause 0-z in steps of 60 ms), up to 64 notes. `&w=cousin` says who it is for. Nothing is stored, and there is no free text, names or photos.
- Browsers never send the part after `#` to a server, and Umami is told to ignore it.
- Facebook only gets the plain piano, because it goes by the page's `og:url` and would lose the song.
- Umami events: `share` (way, song, who, lang) and `song-heard` (lang). Compare them to see if songs bring new families.

## Deploy

1. `python3 tools/build_es.py --check`, then `python3 tools/check.py path/to/axe.min.js` must end with `ALL GOOD`.
2. Commit and push to `main`.
3. Upload `index.html`, `es` (`text/html; charset=utf-8`), `robots.txt`, `sitemap.xml`, `assets/*` and `og/*` to the same keys with the right `Content-Type` and `Cache-Control: public, max-age=300`.
4. Invalidate `/*` in CloudFront.

## Accessibility

Target: WCAG 2.2 AA. Keys are real buttons with names, everything works by keyboard, notes differ by letter, shape and color, the next song note is announced, and motion stops when the device asks for reduced motion. Not yet done: a manual pass with VoiceOver or TalkBack.

## Tasks an AI can pick up

- [ ] Automatic deploy from GitHub Actions on push to `main`, like kidsmanuals
- [ ] Add Kids Piano to the brainstormslab.com hub
- [ ] Work offline (service worker)
- [x] Five more songs from the public domain (London Bridge, Row Row Row Your Boat, When the Saints, Jingle Bells, Oh! Susanna)
- [ ] A song list to jump straight to one song, now that Next has eight to go through
