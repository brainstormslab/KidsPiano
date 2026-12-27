<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Scripts only from this site, Umami and the FeatureGap CDN. No inline scripts, so nothing needs a hash.
     style-src 'unsafe-inline' because the FeatureGap feedback widget injects its CSS. -->
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cloud.umami.is https://cdn.feature-gap.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://cloud.umami.is https://gateway.umami.is https://api-gateway.umami.dev https://api.feature-gap.com; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>Piano para niños: teclas grandes y canciones fáciles</title>
<meta name="description" content="Un piano de colores para los más pequeños, con personajes que cantan y canciones fáciles de seguir. Gratis y sin instalar nada.">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://kidspiano.brainstormslab.com/es">
<link rel="alternate" hreflang="en" href="https://kidspiano.brainstormslab.com/">
<link rel="alternate" hreflang="es" href="https://kidspiano.brainstormslab.com/es">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="Piano para niños · BrainstormsLab">
<meta property="og:url" content="https://kidspiano.brainstormslab.com/es">
<meta property="og:title" content="Piano para niños: teclas grandes y canciones fáciles">
<meta property="og:description" content="Un piano de colores para los más pequeños, con personajes que cantan y canciones fáciles de seguir. Gratis y sin instalar nada.">
<meta property="og:image" content="https://kidspiano.brainstormslab.com/og/kidspiano.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Ocho teclas de piano de colores, cada una con un personaje sonriente">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1B1036">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Kids Piano">
<link rel="preload" href="assets/baloo2-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/style.css">
<link rel="icon" href="assets/icons/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png">
<link rel="manifest" href="assets/manifest.json">
<script defer src="assets/piano.js"></script>
<script defer src="https://cloud.umami.is/script.js" data-website-id="b997e18e-fce8-4113-8076-4badec1c3317" data-exclude-hash="true"></script>
</head>
<body>
<main class="shell">
<h1 class="sr" data-t="title">Kids Piano</h1>
<div class="bar">
<div class="group" id="sounds" role="group" aria-label="Sound" data-t-label="sound">
<button type="button" class="pill" data-sound="piano"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4H21V20H3ZM9 13V20M15 13V20M8 4V13H10V4M14 4V13H16V4"></path></svg><span class="txt" data-t="piano">Piano</span></button>
<button type="button" class="pill" data-sound="bells"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 17H19C17 15 17 13 17 10A5 5 0 0 0 7 10C7 13 7 15 5 17ZM10 20.5H14M12 5V3"></path></svg><span class="txt" data-t="bells">Bells</span></button>
<button type="button" class="pill" data-sound="flute"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 18L15.5 5.5L18.5 8.5L6 21ZM14.5 3.5L20.5 9.5M8.5 15.5H8.51M12 12H12.01"></path></svg><span class="txt" data-t="flute">Flute</span></button>
</div>
<div class="song" id="songInfo" hidden>
<div class="song-title" id="songTitle"></div>
<div class="track" aria-hidden="true"><div class="fill" id="fill"></div></div>
</div>
<div class="group">
<button type="button" class="pill" id="next" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5L14 12L5 19ZM19 5V19"></path></svg><span class="txt" data-t="next">Next song</span></button>
<button type="button" class="pill" id="song"><svg aria-hidden="true" viewBox="0 0 24 24"><path id="songIcon"></path></svg><span class="txt" id="songText">Song</span></button>
<button type="button" class="pill" id="send" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5.5H21V19H3ZM3 6.5L12 13L21 6.5"></path><path class="seal" d="M12 20.5C8.4 18.2 7.4 16.6 7.4 15A2.4 2.4 0 0 1 12 14A2.4 2.4 0 0 1 16.6 15C16.6 16.6 15.6 18.2 12 20.5Z"></path></svg><span class="txt" data-t="send">Send</span></button>
<button type="button" class="pill words" id="names" aria-pressed="false">Do Re Mi</button>
<button type="button" class="pill" id="full" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"></path></svg></button>
</div>
</div>
<p class="sr" role="status" id="say"></p>
<div class="stage"><div class="keys" id="keys" role="group" aria-label="Piano keys" data-t-label="keys"></div></div>
<dialog class="card" id="sheet" aria-labelledby="sheetTitle">
<form method="dialog"><button class="x" data-t-label="close" aria-label="Close"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6L18 18M18 6L6 18"></path></svg></button></form>
<h2 id="sheetTitle" data-t="sheetTitle">Who is it for?</h2>
<div class="cols">
<div class="who" id="who" role="group" aria-labelledby="sheetTitle"></div>
<div class="how">
<div class="pick" id="pick" role="group" aria-label="What to send" data-t-label="what">
<button type="button" id="pickSong" data-t="mySong">My song</button>
<button type="button" id="pickPiano" data-t="thePiano">The piano</button>
</div>
<p class="note tip" id="tip" data-t="tip">Play a song first and you can send it too.</p>
<p class="bubble" id="bubble"></p>
<div class="ways">
<a class="way wa" id="wa" target="_blank" rel="noopener">WhatsApp</a>
<a class="way fb" id="fb" target="_blank" rel="noopener">Facebook</a>
<button type="button" class="way" id="listen" data-t="listen">Listen</button>
<button type="button" class="way" id="copy"></button>
<button type="button" class="way" id="more" data-t="more" hidden>More</button>
</div>
<p class="note" data-t="grown">Ask a grown-up to help you send it.</p>
</div>
</div>
<p class="sr" role="status" id="sheetSay"></p>
</dialog>
<dialog class="card gift" id="gift" aria-labelledby="giftTitle">
<div class="giver" id="giver" aria-hidden="true"></div>
<h2 id="giftTitle"></h2>
<p id="giftText"></p>
<div class="ways">
<button type="button" class="way wa" id="giftPlay"></button>
<button type="button" class="way" id="giftSkip"></button>
</div>
</dialog>
<noscript><p class="nojs">Please turn on JavaScript to play the piano.</p></noscript>
</main>
<script src="https://cdn.feature-gap.com/widget/v0/widget.js" data-site="d2a76fb1135a" async></script>
</body>
</html>
