# Technical notes

Static HTML, CSS, JavaScript and local media; no runtime npm dependencies,
backend, account system, service worker or external analytics. The game is
designed for modern browsers. Effects adapt to device capability and reduced
motion; mobile films are supplied at a smaller resolution.

Serve the released static directory over HTTP(S); no build step required for
the distribution. On GitHub Pages, enable HTTPS, keep the published tree
limited to the approved export, and verify response types and video seeking.
Browser-local saves and achievement records are editable by the user. They
are not authoritative or appropriate for enterprise or personal information.

The included MIT license covers original source and associated documentation,
not audiovisual media. See NOTICES.txt and MEDIA-PERMISSION.txt for asset terms.
Report reproducible issues with browser/device, game mode, and steps;
avoid sharing personal data or unredacted local storage.

## Release

This is the approved public distribution of the frozen 0.30.25 release candidate. GitHub Pages serves the `docs/` directory. The Christmas Eve prototype is preserved on the [archive/classic-mvp](https://github.com/jtflack-grc/grc-vanguard/tree/archive/classic-mvp) branch; it is not the live game. Internal rehearsal tools and private build metadata are excluded.

The promotional trailer and artwork are in `media/` and are not part of the Pages runtime.
