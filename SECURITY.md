# Security model & reporting

GRC: Vanguard is a static, single-player browser game. It does not store sensitive data or authenticate users. A hostile browser extension, compromised device, compromised repository or host, or other code running on the same origin is outside the application's protection boundary. Browser saves are attacker-controlled inputs, not proof of game integrity.

## Release controls

- A bounded schema validates browser saves; card and Villain data are rebuilt from an immutable catalog. Invalid saves fall back to a fresh encounter selector. Only local game/preferences are persisted, including a boolean field-manual acknowledgement.
- The entrance includes two explicitly allowed creator-credit links (Portfolio and LinkedIn), opened only by player action in a new tab with no opener or referrer. The original I on GRC logo is bundled locally. No third-party runtime resources or background connections were added.
- Strict meta Content Security Policy: deny-by-default; local scripts, styles, images, fonts and media only; no arbitrary network connections, workers, objects, embedded frames or form actions. No unsafe-inline or unsafe-eval exceptions.
- The eight new portrait WebPs are dimension- and signature-checked; the four unmodified Lora TrueType faces and included SIL OFL licence are hash-pinned. All are local static assets, not remote services.
- SHA-384 SRI for the linked JavaScript and stylesheet; SHA-256 release manifest for every public file. These detect mismatches, but the manifest itself is not a signed attestation.
- Dependency-free runtime and test harness; npm package metadata is private and no package install is required.
- No credentials, private hosting configuration, generated-audio continuation files, or browser QA fixtures are shipped in the Pages publish folder.
- Prefer HTTPS and verify the public deployment's response headers. Meta CSP cannot set frame-ancestors; HTTP header-level anti-framing, HSTS, Permissions-Policy and reporting depend on hosting. GitHub Pages deployment settings and host-managed vulnerabilities need separate verification.
- Keep browser/OS and development machine patched. Static hosting does not remove browser/media-decoder or platform risks.

## Reporting a suspected issue

Do not post exploit details, secret material, or user/browser data publicly. If deployed to GitHub, use the repository's private vulnerability reporting feature if enabled, or contact the repository owner through a private channel. Include the public version, browser version, concise reproduction steps, and impact. Do not test against other origins or third-party systems.

## Before updating

Run the release checks and local QA fixtures in [TECHNICAL-README.md](TECHNICAL-README.md), review asset hashes and dependency count, and verify that no unreviewed script or resource was introduced. Use a dedicated repository, MFA, least privilege, and protected branch/review rules if available. Do not deploy from an unreviewed pull request. Enable GitHub secret scanning/push protection and dependency alerts where available; monitor host advisories.
