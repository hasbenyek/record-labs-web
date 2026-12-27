# Record Labs Download Website Design System

## Design Read
Reading this as: cross-platform music app download website for desktop and mobile listeners, in a Dark Audio-Studio visual language derived from Record Labs's obsidian-and-signal-red app palette and stepped-pixel R monogram, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## Brand Identity and Mood
Record Labs is a minimalist, modern, lightweight cross-platform music player built with Rust. The download website should feel like a matte audio studio console: focused, honest, crisp, and engineered around real software releases rather than generic marketing decoration.

- **Identity Motif**: The stepped geometric pixel `R` monogram (from `record-labs-icon.svg`) paired with studio-hardware technical spec readouts (exact version tags, exact MB installer sizes, real package formats, and checksum links).
- **No decorative fluff**: Zero glowing radial orbs, zero purple/blue/cyan gradients, zero background grids or dot papers, zero eyebrow pills above the H1, zero fake stats, zero fictional testimonials, zero "Trusted By" logo strips.

## Color Palette (Core + Single Accent)
Max 3 core neutral/brand surfaces plus 1 deliberate accent color (`#FF3B30`). All text pairs meet WCAG AA (4.5:1 normal text, 3:1 large text).

- **Canvas Background (`--color-bg`)**: `#090A0C` (obsidian studio ground matching the app's `#000000` background with slightly softened glare for web reading).
- **Surface 1 (`--color-surface`)**: `#14161A` (matte studio panel derived from app `SurfaceColor` `#1A1C20`).
- **Surface 2 (`--color-elevated`)**: `#1E2128` (derived from app `Elevated` `#252832` for active tabs, player mockups, and dropdown menus).
- **Border Hairline (`--color-border`)**: `#272B35` (crisp 1px divider for rows and panels).
- **Primary Ink (`--color-ink`)**: `#F5F3F1` (alabaster, echoing the official app icon squircle; contrast ratio ~17.5:1 on `#090A0C`).
- **Secondary Ink (`--color-ink-muted`)**: `#A1A6B3` (contrast ratio ~7.8:1 on `#090A0C` and ~6.8:1 on `#14161A`).
- **Primary Button Fill (`--color-cta-bg`)**: `#F5F3F1` with `#090A0C` text (`~17.5:1` contrast, matching the app's `AccentColor = White, onPrimary = Black`).
- **Deliberate Brand Accent (`--color-accent`)**: `#FF3B30` (Record Red from `Main.kt`). Reserved strictly for real state indicators (active OS underline, live Listen Together room indicator dot, live GitHub metadata dot, keyboard focus cue).
- **Accent Surface for White Text (`--color-accent-solid`)**: `#C81E1E` (`>5.5:1` contrast ratio with `#FFFFFF` text on small status tags such as active recording/live markers).
- **Status Tag for iOS Coming Soon**: Neutral elevated surface `#1E2128` with `#F5F3F1` text and `#3E4452` border so honest build status reads clearly without alarmist red.

## Typography
- **Display / Headings**: `Outfit` (weights 500, 600, 700, 800; tight `-0.025em` tracking on H1/H2). Chosen because its crisp geometric letterforms echo the stepped-block `R` monogram while staying clear across English and Indonesian headlines.
- **Body / UI Controls**: `Work Sans` (weights 400, 500, 600; base `16px`, `line-height: 1.55`). Chosen for clean geometric-humanist readability across paragraphs, installer tables, and bilingual labels.
- **Technical Readouts Only**: `JetBrains Mono` (weights 400, 500; `13px-14px`). Used strictly for Linux install commands (`apt`, `dnf`, `chmod`, `makepkg`) and SHA-256 checksum strings. Never used for decorative headings or eyebrows.

## Radius, Elevation, and Spacing
- **Radius Hierarchy**:
  - `8px` for panels, player frame, and command blocks.
  - `6px` for buttons, OS tabs, and language switcher controls.
  - `4px` for technical format tags (`.msi`, `.deb`, `.rpm`, `.AppImage`, `.apk`, `.ipa`).
  - No pill-everything styling across cards, buttons, and inputs.
- **Elevation**: Flat matte ground plane by default. Subtle dark elevation shadow reserved only for the interactive desktop player preview and open menus/dropdowns.
- **Glassmorphism Cap**: At most 1 subtle translucent backdrop surface (the sticky header bar on scroll). Never blur cards, modals, and nav simultaneously.
- **Spacing Rhythm**: Varied section rhythm matching `RHYTHM 3` (55/45 hero split, compact 4-platform download ledger, wide asymmetric lyrics specimen, 2-column Listen Together vs Connect editorial split, thin-divider horizontal technical spec table, concise changelog ledger, minimal 2-column footer).
- **Touch Targets & Responsive Reflow**: All interactive targets are at least `44x44px` on mobile (`390px` viewport) with clear gaps and zero horizontal overflow.

## Navigation Structure (Real Destinations Only)
- Header Left: Stepped-pixel `R` icon mark + `Record Labs` wordmark (links to `/`).
- Header Right (Desktop): `Downloads` (`/downloads`), `Features` (`/#features`), `Changelog` (`/#changelog`), `GitHub` (real repo link), and segmented `EN | ID` language toggle.
- Header Right (Mobile `390px`): Compact `EN/ID` toggle and labeled `Menu` button (never a bare unlabeled icon).

## Platform Availability (4 Platforms)
Live release metadata fetched from `hasbenyek/record-labs-windows` and `hasbenyek/record-labs` with verified static fallback:

1. **Windows** (`v0.1.9`, available now): `RecordLabs-0.1.9.msi` (`441.4 MB`), Windows 10/11 (x64), bundled runtime, auto-updater.
2. **Linux** (`v0.1.9`, available now):
   - Ubuntu, Debian, Mint, Pop!_OS: `record-labs_0.1.9_amd64.deb` (`255.6 MB`) -> `sudo apt install ./record-labs_0.1.9_amd64.deb`
   - Fedora, openSUSE: `record-labs-0.1.9-1.x86_64.rpm` (`254.6 MB`) -> `sudo dnf install ./record-labs-0.1.9-1.x86_64.rpm`
   - Any distro (AppImage): `RecordLabs-0.1.9-x86_64.AppImage` (`289.3 MB`) -> `chmod +x RecordLabs-0.1.9-x86_64.AppImage`
   - Arch Linux (AUR `record-labs-bin`): `record-labs-0.1.9-linux-x86_64.tar.xz` (`255.6 MB`) + `PKGBUILD` -> `makepkg -si`
   - Checksum file: `SHA256SUMS-linux`
3. **Android** (`v2.0.5`, available now): `Record-Labs-2.0.5.apk` (`30.8 MB`) + `Record-Labs-2.0.5.apk.sha256` checksum verification.
4. **iOS** (`Coming soon` / `Segera hadir`): Native iOS client powered by the shared Rust core via UniFFI. No download button until the first release is published.

## Verified Real Architecture & Features
- **Minimalist Rust core & GPU interface**: Native Rust workspace (`Iced` + custom WGSL shaders for OKLab ambient backdrop and Liquid Glass), zero Electron or web-wrapper overhead.
- **Lightweight audio engine**: Pure Rust audio pipeline (`symphonia`, `symphonia-opus`, `cpal`) with WSOLA tempo/pitch control and overlapping equal-power crossfade.
- **Shared mobile core**: `rl-core`, `rl-lyrics`, `rl-media`, `rl-connect`, `rl-cache` exposed to Android and iOS through `UniFFI`.
- **Synced Lyrics**: Word and line timing with Display and Classic typography switch, line translation, and romanization.
- **Listen Together**: Synchronized playback rooms on official builds.
- **Record Labs Connect**: LAN discovery and AES-256-GCM relay handoff between desktop and phone.
- **Music Video Mode & Captions**: Fullscreen video playback with aligned captions.
- **Discord Rich Presence & Last.fm**: Automatic status sharing and scrobbling, plus offline downloads and in-app updater.

## Bilingual Copy Pairs (EN / ID)
- **Hero H1 (EN)**: `Minimalist music playback, built in Rust.`
- **Hero H1 (ID)**: `Pemutar musik minimalis, dibangun dengan Rust.`
- **Hero Body (EN)**: `A lightweight, modern music player with a clean dark interface, native Rust audio core, synced lyrics, Listen Together rooms, and offline downloads for Windows, Linux, and Android. iOS is coming soon.`
- **Hero Body (ID)**: `Pemutar musik modern yang ringan dengan antarmuka gelap minimalis, mesin audio Rust native, lirik tersinkron, ruang Listen Together, dan unduhan offline untuk Windows, Linux, dan Android. iOS segera hadir.`
- **Primary CTA (EN)**: `Download for Windows (.msi)` / `Download Linux packages` / `Download Android APK` / `iOS: Coming soon`.
- **Primary CTA (ID)**: `Unduh untuk Windows (.msi)` / `Unduh paket Linux` / `Unduh APK Android` / `iOS: Segera hadir`.

## Accessibility and Interactive Rules
- Visible keyboard focus ring (`2px solid #FF3B30`, `outline-offset: 2px`) on every interactive control.
- Distinct hover, active, and disabled states with `cursor: pointer` on enabled controls and `cursor: not-allowed` on disabled controls.
- Respect `prefers-reduced-motion: reduce`; motion (`MOTION 2`) stays limited to crisp state transitions.
- Native semantic elements (`<header>`, `<nav>`, `<main>`, `<footer>`, `<button>`, `<a href>`), one `<h1>` per page, and logical heading hierarchy.

## Purpose-Gate Ledger (R-31)
- **Color (`#090A0C` / `#14161A` / `#F5F3F1` + `#FF3B30`)**: Mirrors Record Labs's native OLED-black app chrome, alabaster icon squircle, and `#FF3B30` accent so visitors recognize the real app immediately.
- **Dark Mode Default (R-21)**: Record Labs is a dark-first minimalist music player designed for low-light listening sessions; keeping the site dark preserves direct visual continuity with the product UI.
- **Typography (`Outfit` + `Work Sans` + `JetBrains Mono`)**: Geometric `Outfit` aligns with the stepped-pixel `R` logo, `Work Sans` keeps bilingual paragraphs readable, and `JetBrains Mono` isolates real shell commands and SHA-256 strings.
- **Asymmetric Varied Layout (`RHYTHM 3`)**: Each section matches its content shape (55/45 hero split, 4-platform download ledger, wide lyrics specimen, 2-column room/connect editorial pair, flat 4-row technical spec table, plain changelog, minimal 2-column footer).
- **Icons (R-04)**: Custom geometric inline SVGs matching Record Labs's stepped minimalist aesthetic; zero Lucide defaults, zero sparkles, lightning bolts, stars, or orbs.
- **Badges (R-09)**: Used strictly for factual release tags (`v0.1.9`, `v2.0.5`, `.msi`, `.deb`, `.apk`, `Coming soon`).
- **Glassmorphism (R-10)**: Matte opaque surfaces across cards and tables; subtle blur on the sticky header only (1 element).
- **Shadow (R-12)**: Applied only to the hero player preview frame and open menus so the primary product specimen lifts cleanly off `#090A0C`.
- **Motion (R-19)**: Limited to subtle hover feedback, OS tab switches, lyric progress while playing, and copy-command confirmation.
- **Illustrations (R-22)**: Local geometric studio artwork SVG for the player preview and official `R` monogram; zero stock illustrations or 3D blobs.
