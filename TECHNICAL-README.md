# GRC: Vanguard — The Governance Wars

An original browser-local tactical fantasy card game about governance, risk, and assurance. Eight Villains, three houses, and three difficulty modes. The numbers are fictional game mechanics, not FAIR calculations, advice, or enterprise records.

## Play / deploy

No build, npm install, API keys, backend, analytics, or external dependencies are needed. The private Sites checkout serves the **dist/** directory. A clean GitHub Pages export serves **docs/** instead. The HTML uses only relative paths; the export does not contain the original hosting manifest or repository history.

For local play, serve the publish folder over HTTP on loopback, for example:
    python -m http.server 8080 --bind 127.0.0.1 --directory docs
Use dist instead of docs in the private checkout.

For GitHub Pages, create a dedicated repository, review the files, and publish main /docs via repository Settings > Pages > Deploy from a branch. Enable Enforce HTTPS. Do not upload any workspace, source history, tokens, raw generation files, or real work data. The game is intended to be publicly accessible when Pages is enabled; private repositories do not necessarily mean a private Pages site.

The generated artwork and audio are included as game assets. The encounter selector uses eight separately generated high-resolution adversary illustrations, while the cards and battle view retain their original compact atlases. Lora is bundled as unmodified local TrueType fonts under the SIL Open Font License 1.1; the notice and full license accompany the fonts in assets/Lora-OFL.txt. No network font service is used. No public reuse licence has been selected by the owner. Select a licence and review asset rights before offering any redistribution rights.

## Release checks

Run these with a maintained Node.js version; no third-party npm packages are needed:
    npm run check
    npm audit --ignore-scripts --json

The checks enforce zero dependencies, test the engine and hostile saves, inspect CSP/SRI and local resource references, and verify every shipped file against release-manifest.sha256. Do not blindly refresh integrity values to suppress a failure. Review every intentional file change first, then run:
    npm run integrity:refresh
    npm run check

For browser QA, run:
    npm run qa:prepare
    python -m http.server 8080 --bind 127.0.0.1 --directory .qa-preview

Open http://127.0.0.1:8080/__audit/qa.html. These are intentionally hostile, local-only test fixtures with marker payloads; **never publish .qa-preview**. The phone viewport should safely resume the canonical save; the invalid tablet save should not show Resume; the CSP/SRI fixture should block both marker scripts. Use the battle log to confirm the marker remains literal text. Run npm run qa:clean when finished.

For controls and mechanics, see the in-game Rules and Collection.

## Browser support

Designed for current Chromium-family browsers, Firefox, Safari and mobile equivalents using standard JavaScript, CSS and HTML audio. Desktop Chromium and simulated 390 px / 768 px layouts were tested; actual Safari, Firefox, iOS and Android hardware remain release smoke-test targets. Lossless FLAC is preferred; MP3 is the fallback. Reduced-motion preference and Smooth FX mode are supported. Older non-evergreen browsers, browser-level media restrictions and device-specific audio processing are not guaranteed.

## Privacy

Only game progress, a bounded local playthrough stage, audio/FX preferences, and a boolean field-manual acknowledgement are stored in browser local storage; the game itself has no authentication, tracking, uploads, cookies, or network APIs. The host can log routine HTTP requests, including visitor IP addresses. The entrance includes two explicitly allowed creator-credit links (Portfolio and LinkedIn), opened only by player action in a new tab with no opener or referrer. The original I on GRC logo is bundled locally. No third-party runtime resources or background connections were added. Never use real enterprise, personal or regulated data in this game. Scores and saves are not authoritative: users may edit their own client state; no server-side ranking or prizes are supported.

## Audio credits

Two cat recordings by George Miquilena (17 July 2012), made available under CC0 1.0 Universal, are included as local MP3 transcodes with source metadata removed:
- [Maullido de gata hembra joven](https://commons.wikimedia.org/wiki/File:Maullido_de_gata_hembra_joven.ogg)
- [Maullido de gata hembra](https://commons.wikimedia.org/wiki/File:Maullido_de_gata_hembra.ogg)
- [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)

The Pages organ loop is CD-quality 44.1 kHz, 16-bit stereo FLAC, resampled from the 48 kHz private master to meet the delivery transport limit. It retains the complete cue and loop timing; the original lossless master remains in the private site. The existing 320 kbps MP3 fallback and victory soundtrack are unchanged.
