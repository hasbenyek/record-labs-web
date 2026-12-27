# Record Labs Web

Official download website for **Record Labs**, a minimalist, modern, lightweight cross-platform music player built with Rust.

- **Latest downloads (auto-updating)**: Windows, Linux (`.deb`, `.rpm`, `AppImage`, Arch `tar.xz` + `PKGBUILD`), Android (`.apk` + `.sha256`).
- **iOS**: Marked honestly as coming soon.
- **Older versions archive**: `/downloads/archive` pulls every published release across all platforms directly from GitHub Releases (`hasbenyek/record-labs-windows` and `hasbenyek/record-labs`).
- **Auto-updating redirect endpoints**:
  - `/api/download/windows`
  - `/api/download/android`
  - `/api/download/android-sha256`
  - `/api/download/linux-deb`
  - `/api/download/linux-rpm`
  - `/api/download/linux-appimage`
  - `/api/download/linux-arch`
  - `/api/download/linux-sha256`
  Every button resolves the newest GitHub release automatically (60s ISR + dynamic 302 redirect), so publishing a new GitHub Release updates download links without redeploying Vercel.
- **Languages**: Bilingual `EN / ID` switcher.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run typecheck
npm run build
npm run start
```

## Deploy to Vercel with Custom Domain

1. Push `record-labs-web` to a GitHub repository.
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
3. Add environment variables:
   - `NEXT_PUBLIC_SITE_URL=https://recordlab.cv`
   - Optional `GITHUB_TOKEN=<read-only token>` to raise GitHub API rate limit on Vercel from 60/hr to 5,000/hr.
4. Deploy.
5. Go to **Project Settings -> Domains**, add your custom domain (`recordlab.cv` and `www.recordlab.cv`), and configure the exact DNS and verification records shown by Vercel.
