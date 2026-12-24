# Release security review — 2026-12-24

Decision: suitable for a static public release subject to verification of the actual HTTPS deployment and the owner accepting the limitations below. This is an engineering release gate, not a claim of certification or a comprehensive independent penetration test.

## Scope and architecture

Browser-only game and assets. No runtime dependencies, server, authentication, forms, database, service worker, telemetry, network APIs, user uploads, third-party scripts or accounts. Local storage contains fictional game state and typed preferences, including a boolean field-manual acknowledgement. Save or score tampering is possible and has no externally trusted consequence. The public artifact is the docs/ directory only. Reviewers can reproduce the checks via npm run check and npm audit --ignore-scripts --json.

## OWASP Top 10:2025 scope review

| Risk | Treatment and residual |
|---|---|
| A01 Broken Access Control | No protected records or endpoints. Publish only the static artifact; host/repository permissions are separate. |
| A02 Security Misconfiguration | Deny-by-default meta CSP; local JS, styles, media and images only; no external network API. No credentials or private hosting metadata in exported tree. HTTPS and HTTP response headers require host verification. |
| A03 Software Supply Chain Failures | Dependency-free runtime and development tests; lockfile root only; npm audit returned zero known vulnerable packages; SHA-384 SRI for scripts/styles and SHA-256 exact artifact manifest. Confirm origin/license of assets; protect the GitHub account/repo. |
| A04 Cryptographic Failures | No credentials, confidential data or custom cryptography. HTTPS provided by hosting, not this app. Hashes are integrity evidence, not signatures or authentication. |
| A05 Injection | Schema validation and canonical rehydration, bounded arrays, enumerated IDs, escaped text, no dynamic code evaluation, hostile-save and browser fixture tests. |
| A06 Insecure Design | Single-player offline design; no authoritative scores, payments, sensitive input or authorization decisions. Threats from compromised browser, extensions, same-origin and host outside app boundary. |
| A07 Authentication Failures | Not applicable to gameplay; GitHub owner authentication/MFA remains an operational control. |
| A08 Software or Data Integrity Failures | Catalog immutable; reject malformed saved states; restore canonical data; verify artifact checksums and script/style SRI. No unsandboxed remote scripts. |
| A09 Security Logging and Alerting Failures | No backend or security event ingestion; local battle log is fictional game data. Host/repository logging and security alerts separate. |
| A10 Mishandling of Exceptional Conditions | Bounded storage parsing, fallback on invalid saves, optional storage/audio, animation/dialog fallbacks, action recovery. Resource exhaustion in underlying browser remains possible. |

## Test evidence

- npm audit (full and production scope): 0 reported vulnerabilities, 0 third-party packages.
- 800 Story openings and damage projections, plus 800 baseline simulated duels.
- Security harness: 2,880 full duels spanning eight Villains and three modes; 12,557 simulated turns; 62,610 actions; 12,557 save round-trips; 2,326,044 invariant assertions.
- 701 hostile/invalid saves rejected; 1,720 benign or canonicalized mutations accepted; 120 guaranteed secret-card paths and 10,000 seeded rarity trials (104 inclusions). No invalid secret duplicates or deployments accepted.
- Browser smoke tests (desktop Chromium): normal play, attack and victory, enemy turn animation, save/resume, rules/collection, audio and fallback behavior, secret-card victory without charged mana and no secret in collection; adversarial fixtures: script injection blocked, invalid integrity blocked, malicious log rendered literally, malformed save discarded, valid tampered save canonicalized.
- Simulated 390px and 768px viewports; no horizontal page overflow at 390px; mobile attack playable. No real-device or cross-engine certification.
- Exact static artifact scan: all 33 public files accounted for, local references, asset file signatures, CSP, SRI, hash manifest, no common credential patterns, no external scripts. All media assets decoded with FFmpeg, metadata stripped or encoder-only. Git history credential-pattern scan and git fsck on private development checkout passed prior to final asset addition; public export does not carry history.

## Residual limits and release operations

No guarantee against all CVEs: the host, browser, codec/OS and build machine remain external dependencies. This was targeted manual and automated testing, not a ZAP, Semgrep, Trivy, Gitleaks or full external network pentest. Firefox, Safari, Android and iOS need real-browser/device smoke tests. Meta CSP cannot set frame-ancestors; verify HTTP-level security controls on the final host where configurable. GitHub Pages host may log normal access data. Protect the repository with MFA, review changes and enable platform scanning where available. No licence for general redistribution has been selected by owner; see [technical README audio credits](TECHNICAL-README.md#audio-credits). 

### Pages-specific asset check

The organ loop was resampled from the private 48 kHz stereo master to 44.1 kHz/16-bit stereo FLAC for the GitHub transfer limit. It was decoded and duration verified (167.975 seconds, unchanged within sample rounding). Other shipped audio assets are unchanged. The Pages-specific hash manifest was regenerated and the entire release gate rerun against these exact files. 

### Follow-up: branding and second-playthrough progression

The release gate was rerun after replacing the header mark with the existing portfolio logo and adding two deliberate, exact allowlisted external credit anchors (new-tab, noopener/noreferrer). No policy relaxation, new dependencies, executable assets or network API changes were needed. The public game now contains 34 integrity-checked files. Added regressions check the bounded local progression across all 24 villain/difficulty combinations, reload/resume, legacy migration and malformed stored stage inputs. The existing 2,880 duel, 10,000 rarity-trial, hostile-save and SRI/CSP checks still pass. npm audit: 0 reported vulnerabilities. The static release manifest was regenerated for the updated game.

### Follow-up: launch presentation and first-run field manual

The entrance uses responsive live-text gold title typography, larger local creator credits, and the existing field manual automatically on the first visit until dismissed. A strictly typed local boolean records dismissal; opening or closing the manual does not advance the secret-card sequence. Chromium smoke tests verified first-load display, dismissal, reload, manual reopening, first-duel exclusion and second-duel guarantee. Responsive layout checked at 390px, 768px, 1280px and 1363px widths. No new runtime assets or dependencies; regenerated SRI and manifest and reran the release gate.

### Follow-up: high-resolution encounter art and local typography

All eight 512 × 512 atlas crops used for the large encounter preview have been supplemented with independently generated native 1254 × 1254 high-quality WebP portraits; the original atlases remain the fallback and are unchanged for cards/battle. The selector loads only the chosen large portrait. Four unmodified Lora TrueType faces and their SIL OFL 1.1 notice are bundled locally. Exact font hashes, WebP signatures and square portrait dimensions, the eight selector mappings, image/font CSP directives, asset references and the 47-file SHA-256 manifest are enforced by the release gate. No new npm dependencies or remote resource requests; audio, engine, save schema, and secret-card scheduling are unchanged.
