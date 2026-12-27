export type Lang = "en" | "id";

export interface CopyDict {
  siteTitle: string;
  siteDescription: string;
  skipToContent: string;
  nav: {
    downloads: string;
    features: string;
    changelog: string;
    github: string;
    menu: string;
    close: string;
    langGroupLabel: string;
  };
  hero: {
    h1: string;
    body: string;
    allPlatforms: string;
    seeOlderVersions: string;
    downloadWindows: string;
    downloadMacArm: string;
    downloadMacIntel: string;
    downloadLinux: string;
    downloadAndroid: string;
    iosComingSoon: string;
    iosMeta: string;
    windowsMeta: (version: string, size: string) => string;
    macosMeta: (version: string, armSize: string, x64Size: string) => string;
    linuxMeta: (version: string) => string;
    androidMeta: (version: string, size: string) => string;
    osTabListLabel: string;
    comingSoonTag: string;
  };
  player: {
    screenshotAlt: string;
    carouselLabel: string;
    prevSlide: string;
    nextSlide: string;
    goToSlide: (n: number, label: string) => string;
    slides: Array<{ title: string; alt: string }>;
    trackTitle: string;
    trackArtist: string;
    engineLabel: string;
    listenTogether: string;
    liveRoomLabel: string;
    queueLabel: string;
    playAria: string;
    pauseAria: string;
    toggleQueueAria: string;
    closeQueueAria: string;
    upNext: string;
    scrubberAria: string;
  };
  downloadsSection: {
    heading: string;
    sub: (isLive: boolean) => string;
    githubReleases: string;
    fullGuideLink: string;
    windowsDesc: string;
    macosDesc: string;
    linuxDesc: string;
    androidDesc: string;
    iosDesc: string;
    downloadMsi: string;
    macArmShort: string;
    macIntelShort: string;
    viewLinuxCommands: string;
    hideLinuxCommands: string;
    downloadApk: string;
    checksumLabel: string;
    comingSoon: string;
    copy: string;
    copied: string;
    copyAria: (label: string) => string;
  };
  features: {
    lyricsHeading: string;
    lyricsBody: string;
    lyricSpecimenLabel: string;
    displayFont: string;
    classicFont: string;
    fontToggleAria: string;
    listenHeading: string;
    listenBody: string;
    connectHeading: string;
    connectBody: string;
    specsHeading: string;
    specs: Array<{ label: string; detail: string }>;
  };
  changelog: {
    heading: string;
    viewAll: string;
    desktopLabel: string;
    androidLabel: string;
  };
  downloadsPage: {
    h1: string;
    subtitle: string;
    filterLabel: string;
    filterAll: string;
    stable: string;
    comingSoon: string;
    windowsReq: string;
    windowsNotes: string;
    windowsCta: string;
    macosNotes: string;
    macosArmTitle: string;
    macosIntelTitle: string;
    macosArmCta: string;
    macosIntelCta: string;
    linuxNotes: string;
    linuxChecksumLink: string;
    androidNotes: string;
    androidCta: string;
    androidChecksumCta: string;
    iosNotes: string;
    iosDetail: string;
    iosActionDisabled: string;
    iosRepoLink: string;
    emptyFilterTitle: string;
    emptyFilterAction: string;
    statusLive: string;
    statusFallback: string;
    statusError: string;
    statusLoading: string;
    statusHint: string;
    refreshBtn: string;
    refreshingBtn: string;
    fallbackDesktop: string;
    fallbackAndroid: string;
    updatedAt: (iso: string) => string;
  };
  archivePage: {
    h1: string;
    subtitle: string;
    backToLatest: string;
    searchLabel: string;
    searchPlaceholder: string;
    filterLabel: string;
    filterAll: string;
    latestTag: string;
    prereleaseTag: string;
    showNotes: string;
    hideNotes: string;
    downloadAsset: string;
    viewOnGithub: string;
    releasesCount: (n: number) => string;
    emptyTitle: string;
    emptyReset: string;
    statusLive: string;
    statusFallback: string;
    statusError: string;
    statusLoading: string;
    refreshBtn: string;
    refreshingBtn: string;
    checksumTag: string;
    noAssets: string;
  };
  footer: {
    tagline: string;
    downloads: string;
    olderVersions: string;
    desktopRepo: string;
    mobileRepo: string;
    listenServer: string;
  };
}

export const COPY: Record<Lang, CopyDict> = {
  en: {
    siteTitle: "Record Labs: Minimalist Music Player Built in Rust",
    siteDescription:
      "A minimalist, modern, lightweight music player built with Rust. Download for Windows, macOS, Linux, and Android. iOS coming soon.",
    skipToContent: "Skip to content",
    nav: {
      downloads: "Downloads",
      features: "Features",
      changelog: "Changelog",
      github: "GitHub",
      menu: "Menu",
      close: "Close",
      langGroupLabel: "Language switcher",
    },
    hero: {
      h1: "Minimalist music playback, built in Rust.",
      body: "A lightweight, modern music player with a clean dark interface, native Rust audio core, synced lyrics, Listen Together rooms, and offline downloads for Windows, macOS, Linux, and Android. iOS is coming soon.",
      allPlatforms: "All platforms",
      seeOlderVersions: "See the older versions",
      downloadWindows: "Download for Windows (.msi)",
      downloadMacArm: "macOS (Apple Silicon)",
      downloadMacIntel: "Intel (.dmg)",
      downloadLinux: "Download Linux packages",
      downloadAndroid: "Download Android APK",
      iosComingSoon: "iOS: Coming soon",
      iosMeta: "Shared Rust core via UniFFI · In active preparation",
      windowsMeta: (v, s) => `${v} · ${s} · Windows 10/11 (x64)`,
      macosMeta: (v, a, x) => `${v} · Apple Silicon (${a}) · Intel (${x})`,
      linuxMeta: (v) => `${v} · .deb, .rpm, AppImage, Arch`,
      androidMeta: (v, s) => `${v} · ${s} · Android APK + SHA-256`,
      osTabListLabel: "Select operating system",
      comingSoonTag: "Coming soon",
    },
    player: {
      screenshotAlt:
        "Record Labs desktop player showing ambient artwork backdrop and word-synced lyrics",
      carouselLabel: "Record Labs app preview screenshots",
      prevSlide: "Previous screenshot",
      nextSlide: "Next screenshot",
      goToSlide: (n, label) => `Show screenshot ${n}: ${label}`,
      slides: [
        {
          title: "Desktop Home",
          alt: "Record Labs desktop home screen with mood filters, search bar, and Speed dial grid",
        },
        {
          title: "Desktop Lyrics",
          alt: "Record Labs desktop player showing ambient artwork backdrop and word-synced lyrics",
        },
        {
          title: "Ambient Player",
          alt: "Record Labs desktop fullscreen ambient now playing view with playback controls",
        },
        {
          title: "Mobile Player",
          alt: "Record Labs mobile now playing screen with artwork, synced line, and playback controls",
        },
        {
          title: "Mobile Lyrics",
          alt: "Record Labs mobile synced lyrics view with compact track header and translation control",
        },
      ],
      trackTitle: "Midnight Signal",
      trackArtist: "Harbor Echo",
      engineLabel: "Opus audio · Rust engine",
      listenTogether: "Listen Together",
      liveRoomLabel: "Sample live room state",
      queueLabel: "Queue",
      playAria: "Play sample track",
      pauseAria: "Pause sample track",
      toggleQueueAria: "Toggle sample queue",
      closeQueueAria: "Close sample queue",
      upNext: "Up next",
      scrubberAria: "Track progress",
    },
    downloadsSection: {
      heading: "Downloads",
      sub: (isLive) =>
        isLive
          ? "Live release metadata from GitHub Releases. Available now for Windows, macOS, Linux, and Android."
          : "Showing verified cached release metadata. Direct GitHub Releases links remain active.",
      githubReleases: "GitHub Releases",
      fullGuideLink: "Full install guide & checksums",
      windowsDesc: "Bundled runtime, lightweight native interface, auto-updater",
      macosDesc: "Apple Silicon and Intel .dmg installers with media key support",
      linuxDesc: "Ubuntu, Debian, Fedora, openSUSE, AppImage, and Arch",
      androidDesc: "Signed release APK with R8 optimization and update check",
      iosDesc: "Native iOS client powered by the shared Rust core via UniFFI",
      downloadMsi: "Download .msi",
      macArmShort: "Apple Silicon",
      macIntelShort: "Intel",
      viewLinuxCommands: "View Linux commands",
      hideLinuxCommands: "Hide Linux commands",
      downloadApk: "Download APK",
      checksumLabel: ".sha256",
      comingSoon: "Coming soon",
      copy: "Copy",
      copied: "Copied",
      copyAria: (label) => `Copy install command for ${label}`,
    },
    features: {
      lyricsHeading: "Synced lyrics with Display and Classic typography",
      lyricsBody:
        "Follow word and line timing directly inside the player, with optional translation and romanization lines underneath. Switch between Display and Classic lyric fonts from the player menu at any time.",
      lyricSpecimenLabel: "Lyric typography",
      displayFont: "Display",
      classicFont: "Classic",
      fontToggleAria: "Switch lyric typography",
      listenHeading: "Listen Together",
      listenBody:
        "Create a synchronized playback room on official builds. Queue tracks together and keep every listener locked to the same timestamp.",
      connectHeading: "Record Labs Connect",
      connectBody:
        "Control and hand off active playback across desktop and phone over your local network or encrypted relay.",
      specsHeading: "Built around a lightweight Rust core",
      specs: [
        {
          label: "Rust core and GPU interface",
          detail:
            "Native Rust workspace with Iced and custom WGSL shaders for ambient OKLab backdrops and Liquid Glass, without Electron overhead.",
        },
        {
          label: "Pure Rust audio engine",
          detail:
            "Decoded with symphonia and Opus over cpal, with WSOLA tempo and pitch control plus overlapping equal-power crossfade.",
        },
        {
          label: "Music video mode and captions",
          detail:
            "Fullscreen video playback with aligned captions and quick audio or video switching.",
        },
        {
          label: "Discord, Last.fm, and offline library",
          detail:
            "Built-in Rich Presence, Last.fm scrobbling, local offline downloads, and in-app updater.",
        },
      ],
    },
    changelog: {
      heading: "Recent releases",
      viewAll: "View all releases on GitHub",
      desktopLabel: "Windows & Linux",
      androidLabel: "Android",
    },
    downloadsPage: {
      h1: "Download Record Labs",
      subtitle:
        "Verified installers for Windows, macOS, Linux, and Android published on GitHub Releases. iOS is coming soon.",
      filterLabel: "Filter by operating system",
      filterAll: "All",
      stable: "Stable",
      comingSoon: "Coming soon",
      windowsReq: "Windows 10/11 (x64)",
      windowsNotes:
        "Bundled runtime with no extra setup required. Includes automatic in-app updates from GitHub Releases.",
      windowsCta: "Download Windows .msi",
      macosNotes:
        "Universal desktop app builds packaged as separate .dmg images for Apple Silicon and Intel Macs.",
      macosArmTitle: "Apple Silicon (M1 to M4)",
      macosIntelTitle: "Intel Mac (x86_64)",
      macosArmCta: "Download arm64 .dmg",
      macosIntelCta: "Download x64 .dmg",
      linuxNotes:
        "Tested across Ubuntu 22.04/24.04, Debian 12, Fedora 42, openSUSE Tumbleweed/Leap 15.6, and Arch Linux.",
      linuxChecksumLink: "Download SHA256SUMS-linux",
      androidNotes:
        "Signed release APK with R8 optimization, baseline profile, and in-app update notifications.",
      androidCta: "Download Android APK",
      androidChecksumCta: "Download .sha256 checksum",
      iosNotes: "Native iOS app built on the shared Rust core.",
      iosDetail:
        "The iOS client is currently in preparation and is not yet open for public download. It shares the same Rust core (lyrics, audio pipeline, Connect, and cache) through UniFFI.",
      iosActionDisabled: "Coming soon",
      iosRepoLink: "Follow development on GitHub",
      emptyFilterTitle: "No installers match this filter.",
      emptyFilterAction: "Show all platforms",
      statusLive: "Live release metadata from GitHub Releases",
      statusFallback: "Cached release metadata (GitHub API unavailable)",
      statusError: "Could not refresh from GitHub API. Showing last verified data.",
      statusLoading: "Refreshing release metadata from GitHub...",
      statusHint:
        "If an asset link fails to resolve, use the direct GitHub Releases pages below.",
      refreshBtn: "Refresh metadata",
      refreshingBtn: "Refreshing...",
      fallbackDesktop: "Desktop Releases",
      fallbackAndroid: "Android Releases",
      updatedAt: (iso) => `Updated ${iso}`,
    },
    archivePage: {
      h1: "Older versions",
      subtitle:
        "Every published Record Labs release across all platforms, pulled directly from GitHub Releases.",
      backToLatest: "Back to latest downloads",
      searchLabel: "Filter releases",
      searchPlaceholder: "Search version or filename (e.g. v0.1.8, apk, AppImage)",
      filterLabel: "Filter archive by platform",
      filterAll: "All",
      latestTag: "Latest",
      prereleaseTag: "Pre-release",
      showNotes: "Release notes",
      hideNotes: "Hide notes",
      downloadAsset: "Download",
      viewOnGithub: "GitHub",
      releasesCount: (n) => `${n} ${n === 1 ? "release" : "releases"}`,
      emptyTitle: "No releases match this filter or search query.",
      emptyReset: "Reset filters",
      statusLive: "Live archive from GitHub Releases",
      statusFallback: "Cached archive metadata (GitHub API unavailable)",
      statusError: "Could not refresh archive from GitHub API. Showing last loaded data.",
      statusLoading: "Refreshing archive from GitHub...",
      refreshBtn: "Refresh releases",
      refreshingBtn: "Refreshing...",
      checksumTag: "Checksum",
      noAssets: "No attached installer files on this release.",
    },
    footer: {
      tagline: "Record Labs. Minimalist, lightweight music player built with Rust.",
      downloads: "Downloads",
      olderVersions: "Older versions",
      desktopRepo: "Desktop Repo",
      mobileRepo: "Mobile Repo",
      listenServer: "Listen Together Server",
    },
  },
  id: {
    siteTitle: "Record Labs: Pemutar Musik Minimalis Berbasis Rust",
    siteDescription:
      "Pemutar musik minimalis, modern, dan ringan yang dibangun dengan Rust. Unduh untuk Windows, macOS, Linux, dan Android. iOS segera hadir.",
    skipToContent: "Lewati ke konten",
    nav: {
      downloads: "Unduhan",
      features: "Fitur",
      changelog: "Rilis",
      github: "GitHub",
      menu: "Menu",
      close: "Tutup",
      langGroupLabel: "Pilihan bahasa",
    },
    hero: {
      h1: "Pemutar musik minimalis, dibangun dengan Rust.",
      body: "Pemutar musik modern yang ringan dengan antarmuka gelap yang bersih, inti audio Rust native, lirik tersinkron, ruang Listen Together, dan unduhan offline untuk Windows, macOS, Linux, dan Android. iOS segera hadir.",
      allPlatforms: "Semua platform",
      seeOlderVersions: "Lihat versi lama",
      downloadWindows: "Unduh untuk Windows (.msi)",
      downloadMacArm: "macOS (Apple Silicon)",
      downloadMacIntel: "Intel (.dmg)",
      downloadLinux: "Unduh paket Linux",
      downloadAndroid: "Unduh APK Android",
      iosComingSoon: "iOS: Segera hadir",
      iosMeta: "Inti Rust bersama via UniFFI · Sedang dipersiapkan",
      windowsMeta: (v, s) => `${v} · ${s} · Windows 10/11 (x64)`,
      macosMeta: (v, a, x) => `${v} · Apple Silicon (${a}) · Intel (${x})`,
      linuxMeta: (v) => `${v} · .deb, .rpm, AppImage, Arch`,
      androidMeta: (v, s) => `${v} · ${s} · APK Android + SHA-256`,
      osTabListLabel: "Pilih sistem operasi",
      comingSoonTag: "Segera hadir",
    },
    player: {
      screenshotAlt:
        "Tampilan pemutar desktop Record Labs dengan latar ambient dan lirik tersinkron per kata",
      carouselLabel: "Galeri tangkapan layar aplikasi Record Labs",
      prevSlide: "Gambar sebelumnya",
      nextSlide: "Gambar berikutnya",
      goToSlide: (n, label) => `Tampilkan gambar ${n}: ${label}`,
      slides: [
        {
          title: "Beranda Desktop",
          alt: "Beranda desktop Record Labs dengan filter suasana, kolom pencarian, dan grid Speed dial",
        },
        {
          title: "Lirik Desktop",
          alt: "Tampilan pemutar desktop Record Labs dengan latar ambient dan lirik tersinkron per kata",
        },
        {
          title: "Pemutar Ambient",
          alt: "Tampilan pemutar layar penuh ambient desktop Record Labs dengan kontrol pemutaran",
        },
        {
          title: "Pemutar Mobile",
          alt: "Tampilan pemutar mobile Record Labs dengan sampul album, baris lirik tersinkron, dan kontrol",
        },
        {
          title: "Lirik Mobile",
          alt: "Tampilan lirik tersinkron mobile Record Labs dengan header lagu ringkas dan tombol terjemahan",
        },
      ],
      trackTitle: "Midnight Signal",
      trackArtist: "Harbor Echo",
      engineLabel: "Audio Opus · Mesin Rust",
      listenTogether: "Listen Together",
      liveRoomLabel: "Contoh status ruang aktif",
      queueLabel: "Antrean",
      playAria: "Putar contoh lagu",
      pauseAria: "Jeda contoh lagu",
      toggleQueueAria: "Buka atau tutup contoh antrean",
      closeQueueAria: "Tutup contoh antrean",
      upNext: "Berikutnya",
      scrubberAria: "Progres lagu",
    },
    downloadsSection: {
      heading: "Unduhan",
      sub: (isLive) =>
        isLive
          ? "Metadata rilis langsung dari GitHub Releases. Tersedia sekarang untuk Windows, macOS, Linux, dan Android."
          : "Menampilkan metadata rilis terverifikasi. Tautan langsung ke GitHub Releases tetap aktif.",
      githubReleases: "GitHub Releases",
      fullGuideLink: "Panduan instalasi lengkap & checksum",
      windowsDesc: "Runtime bawaan, antarmuka native ringan, pembaruan otomatis",
      macosDesc: "Installer .dmg Apple Silicon dan Intel dengan kontrol tombol media",
      linuxDesc: "Ubuntu, Debian, Fedora, openSUSE, AppImage, dan Arch",
      androidDesc: "APK rilis bertanda tangan dengan optimasi R8 dan cek pembaruan",
      iosDesc: "Aplikasi iOS native dengan inti Rust bersama lewat UniFFI",
      downloadMsi: "Unduh .msi",
      macArmShort: "Apple Silicon",
      macIntelShort: "Intel",
      viewLinuxCommands: "Lihat perintah Linux",
      hideLinuxCommands: "Tutup perintah Linux",
      downloadApk: "Unduh APK",
      checksumLabel: ".sha256",
      comingSoon: "Segera hadir",
      copy: "Salin",
      copied: "Disalin",
      copyAria: (label) => `Salin perintah instalasi untuk ${label}`,
    },
    features: {
      lyricsHeading: "Lirik tersinkron dengan tipografi Display dan Classic",
      lyricsBody:
        "Ikuti ketukan kata dan baris langsung di dalam pemutar, lengkap dengan terjemahan dan romanisasi di bawahnya. Ganti font lirik antara Display dan Classic kapan saja dari menu pemutar.",
      lyricSpecimenLabel: "Tipografi lirik",
      displayFont: "Display",
      classicFont: "Classic",
      fontToggleAria: "Ganti tipografi lirik",
      listenHeading: "Listen Together",
      listenBody:
        "Buat ruang dengar tersinkron di build resmi. Susun antrean bersama dan jaga semua pendengar tetap di detik yang sama.",
      connectHeading: "Record Labs Connect",
      connectBody:
        "Kontrol dan pindahkan pemutaran aktif antara desktop dan ponsel melalui jaringan lokal atau relay terenkripsi.",
      specsHeading: "Dibangun di atas inti Rust yang ringan",
      specs: [
        {
          label: "Inti Rust dan antarmuka GPU",
          detail:
            "Workspace Rust native dengan Iced dan shader WGSL kustom untuk latar OKLab dan Liquid Glass, tanpa beban Electron.",
        },
        {
          label: "Mesin audio Rust murni",
          detail:
            "Decode dengan symphonia dan Opus melalui cpal, kontrol tempo serta pitch WSOLA, dan crossfade overlapping.",
        },
        {
          label: "Mode video musik dan takarir",
          detail:
            "Pemutaran video layar penuh dengan takarir tersinkron dan perpindahan cepat antara audio dan video.",
        },
        {
          label: "Discord, Last.fm, dan pustaka offline",
          detail:
            "Rich Presence bawaan, scrobbling Last.fm, unduhan offline lokal, dan pembaruan langsung di aplikasi.",
        },
      ],
    },
    changelog: {
      heading: "Rilis terbaru",
      viewAll: "Lihat semua rilis di GitHub",
      desktopLabel: "Windows & Linux",
      androidLabel: "Android",
    },
    downloadsPage: {
      h1: "Unduh Record Labs",
      subtitle:
        "Installer terverifikasi untuk Windows, macOS, Linux, dan Android dari GitHub Releases. iOS segera hadir.",
      filterLabel: "Filter berdasarkan sistem operasi",
      filterAll: "Semua",
      stable: "Stabil",
      comingSoon: "Segera hadir",
      windowsReq: "Windows 10/11 (x64)",
      windowsNotes:
        "Runtime sudah termasuk tanpa instalasi tambahan. Dilengkapi pembaruan otomatis dari GitHub Releases.",
      windowsCta: "Unduh Windows .msi",
      macosNotes:
        "Tersedia dalam file .dmg terpisah untuk Mac Apple Silicon dan Intel.",
      macosArmTitle: "Apple Silicon (M1 hingga M4)",
      macosIntelTitle: "Intel Mac (x86_64)",
      macosArmCta: "Unduh arm64 .dmg",
      macosIntelCta: "Unduh x64 .dmg",
      linuxNotes:
        "Sudah diuji di Ubuntu 22.04/24.04, Debian 12, Fedora 42, openSUSE Tumbleweed/Leap 15.6, dan Arch Linux.",
      linuxChecksumLink: "Unduh SHA256SUMS-linux",
      androidNotes:
        "APK rilis bertanda tangan dengan optimasi R8, baseline profile, dan notifikasi pembaruan di aplikasi.",
      androidCta: "Unduh APK Android",
      androidChecksumCta: "Unduh checksum .sha256",
      iosNotes: "Aplikasi iOS native di atas inti Rust bersama.",
      iosDetail:
        "Klien iOS masih dalam tahap persiapan dan belum dibuka untuk unduhan publik. Aplikasi ini berbagi inti Rust yang sama (lirik, pipeline audio, Connect, dan cache) lewat UniFFI.",
      iosActionDisabled: "Segera hadir",
      iosRepoLink: "Ikuti perkembangan di GitHub",
      emptyFilterTitle: "Tidak ada installer untuk filter ini.",
      emptyFilterAction: "Tampilkan semua platform",
      statusLive: "Metadata rilis langsung dari GitHub Releases",
      statusFallback: "Metadata cadangan terverifikasi (API GitHub tidak tersedia)",
      statusError: "Gagal memperbarui dari API GitHub. Menampilkan data terverifikasi terakhir.",
      statusLoading: "Memperbarui metadata rilis dari GitHub...",
      statusHint:
        "Jika tautan file gagal dibuka, gunakan halaman GitHub Releases langsung di samping.",
      refreshBtn: "Perbarui metadata",
      refreshingBtn: "Memperbarui...",
      fallbackDesktop: "Rilis Desktop",
      fallbackAndroid: "Rilis Android",
      updatedAt: (iso) => `Diperbarui ${iso}`,
    },
    archivePage: {
      h1: "Versi lama",
      subtitle:
        "Semua rilis Record Labs yang pernah dipublikasikan untuk seluruh platform, diambil langsung dari GitHub Releases.",
      backToLatest: "Kembali ke unduhan terbaru",
      searchLabel: "Cari rilis",
      searchPlaceholder: "Cari versi atau nama file (mis. v0.1.8, apk, AppImage)",
      filterLabel: "Filter arsip berdasarkan platform",
      filterAll: "Semua",
      latestTag: "Terbaru",
      prereleaseTag: "Pra-rilis",
      showNotes: "Catatan rilis",
      hideNotes: "Tutup catatan",
      downloadAsset: "Unduh",
      viewOnGithub: "GitHub",
      releasesCount: (n) => `${n} rilis`,
      emptyTitle: "Tidak ada rilis yang cocok dengan filter atau pencarian ini.",
      emptyReset: "Atur ulang filter",
      statusLive: "Arsip langsung dari GitHub Releases",
      statusFallback: "Metadata arsip cadangan (API GitHub tidak tersedia)",
      statusError: "Gagal memperbarui arsip dari API GitHub. Menampilkan data terakhir.",
      statusLoading: "Memperbarui arsip dari GitHub...",
      refreshBtn: "Perbarui rilis",
      refreshingBtn: "Memperbarui...",
      checksumTag: "Checksum",
      noAssets: "Tidak ada file installer terlampir pada rilis ini.",
    },
    footer: {
      tagline: "Record Labs. Pemutar musik minimalis dan ringan yang dibangun dengan Rust.",
      downloads: "Unduhan",
      olderVersions: "Versi lama",
      desktopRepo: "Repo Desktop",
      mobileRepo: "Repo Mobile",
      listenServer: "Server Listen Together",
    },
  },
};
