# LibreQR 🔗

**100% Free QR Code Generator - No Intermediaries, No Ads, No Restrictions**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
[![Latest release](https://img.shields.io/github/v/release/gabrigbxp/LibreQR)](https://github.com/gabrigbxp/LibreQR/releases/latest)
![Platform](https://img.shields.io/badge/platform-Web%20%7C%20Desktop-lightgrey.svg)

## 🌟 Why LibreQR?

Unlike other QR code generators that create shortened links tied to their services, **LibreQR generates permanent QR codes** that work forever, without depending on external servers or paid subscriptions.

### ✅ What Makes Us Different

- **🚫 No Intermediaries**: Direct QR codes, not shortened links
- **💯 100% Free**: No premium features, no hidden costs
- **🔒 Privacy First**: No tracking, no data collection
- **📱 Works Offline**: Generate QR codes without internet
- **🎨 Open Source**: Transparent and community-driven
- **⚡ No Expiration**: Your QR codes work forever

## 🚀 Features

### QR Code Types Supported

- **WiFi** supports open, protected and hidden networks.
- **Contact cards (vCard)** include multiple phone numbers, email addresses and social profiles.
- **Calendar events** support timed and all-day events. For an all-day event, select the last day to include.
- **URLs and text** preserve the entered content. For a bare domain, you can accept an HTTPS suggestion.
- **Locations** support coordinates with optional altitude, named pins for Android and Google Maps links.
- **WhatsApp** opens a chat with an optional message. Include the country code.
- **Email** prepares a draft with an optional subject and message.
- **Phone** opens the dialer.
- **SMS** prepares a text message.
- **Social profiles** generate links from usernames for Instagram, Facebook, LinkedIn, TikTok, YouTube, X, GitHub and Telegram.

### Technical Features

- **🎨 Customizable Design**: Colors, logos, and styling
- **📱 Responsive Design**: Works on all devices
- **🌍 Multi-language**: English and Spanish support
- **🔧 Advanced Options**: Error correction, mask patterns, versions
- **PNG and SVG exports** work locally in both the browser and the desktop app. SVG keeps the QR modules vector-based and embeds a raster copy of the logo. Its longest side covers a quarter of the QR width.
- **Automatic verification** uses jsQR to decode the rendered image, including colors and the logo, and compares the result with the original content. If it cannot confirm a match, LibreQR shows a warning and still allows export. Test the printed code with a phone before distributing it.

## 🛠️ Technology Stack

- **Frontend**: React 19 + TypeScript 7
- **UI Framework**: Material UI v9
- **State Management**: Redux Toolkit
- **Desktop App**: Electron
- **QR Generation**: qrcode library
- **Build Tools**: Webpack + Babel

## 📦 Installation & Usage

### 🌐 Web Version (Recommended)

Visit: [https://gabrigbxp.github.io/LibreQR/](https://gabrigbxp.github.io/LibreQR/)

### 💻 Desktop Application

#### Download Pre-built Installers

Download the latest version for your operating system:

**[📥 Download Latest Release](https://github.com/gabrigbxp/LibreQR/releases/latest)**

| Platform              | Download                             |
| --------------------- | ------------------------------------ |
| Windows               | Setup `.exe` or portable `win32` ZIP |
| macOS (Apple Silicon) | `darwin-arm64` ZIP                   |
| macOS (Intel)         | `darwin-x64` ZIP                     |
| Debian and Ubuntu     | `.deb`                               |
| Fedora and RHEL       | `.rpm`                               |

#### Build from Source

Use Node.js 22.24.0 as specified in `.nvmrc`. With nvm, run `nvm install` in the project directory to select that version.

```bash
# Clone the repository
git clone https://github.com/gabrigbxp/LibreQR.git
cd LibreQR

# Install the locked dependencies
npm ci

# Run desktop application
npm start

# Build for production
npm run make
```

### Development

`npm run typecheck` runs TypeScript 7 through the `@typescript/native` npm alias. ESLint and Webpack's type checker use the TypeScript 6 API through Microsoft's `@typescript/typescript6` compatibility package.

```bash
# Test QR content generation and release versioning
npm test

# Check types with TypeScript 7
npm run typecheck

# Run web version in development
npm run web

# Run linter
npm run lint

# Format code
npm run format
```

### Automatic desktop releases

On each push to `master`, [Build and Release](.github/workflows/release.yml) examines all commits since the highest stable `vX.Y.Z` tag in the branch history. Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). Only the largest applicable increment is used.

| Commit example                                                    | Increment | Starting at `v1.1.0` |
| ----------------------------------------------------------------- | --------- | -------------------- |
| `fix(wifi): escape network names`                                 | Patch     | `v1.1.1`             |
| `feat: add a QR type`                                             | Minor     | `v1.2.0`             |
| `feat!: replace the export format` or a `BREAKING CHANGE:` footer | Major     | `v2.0.0`             |
| Only documentation, maintenance or other unrecognized messages    | None      | No desktop release   |

Run `node scripts/release-version.mjs` in a checkout with full history and tags to preview the next version. Empty output means no release is due. A version already prepared in both npm files is reused when it matches the calculation.

The macOS runner builds separate ZIPs for Apple Silicon and Intel with `npm run make -- --arch=arm64,x64`. Both ZIPs must match the release version. Once all three platform builds and installer checks pass, [the publish script](scripts/publish-release.sh) updates `package.json` and `package-lock.json` if needed, pushes the version commit and annotated tag together, then publishes the installers in one GitHub release.

Release notes group breaking changes, features and fixes from the same commits used to calculate the version. A link to the full history includes maintenance and other changes. Run `node scripts/release-notes.mjs v1.2.0` to preview the notes for that tag. If it does not exist yet, the preview uses `HEAD`.

Repository rules must allow GitHub Actions to update `master` and create version tags. Run `git pull --ff-only` before starting new work to pick up the version commit. Browse [GitHub tags](https://github.com/gabrigbxp/LibreQR/tags) or run `git fetch origin --tags` and `git tag --list` to see them locally.

If an upload fails after tagging, rerun the failed job. You can also run the workflow on the existing tag with `gh workflow run release.yml --ref vX.Y.Z`. It can finish a draft and leaves published releases untouched. Manually pushed version tags must match both npm files. GitHub Pages deploys separately.

## 🤝 Contributing

Contributions are welcome! This project is open source and community-driven.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Gabriel Gustavo Scocozza**

- GitHub: [@gabrigbxp](https://github.com/gabrigbxp)
- Email: scocozza.gabriel@gmail.com

## ⭐ Support

If you find this project useful, please consider:

- Giving it a star on GitHub ⭐
- Sharing it with others who might find it useful
- [![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/gabri_xp)

## 🔗 Links

- **Live Demo**: [https://gabrigbxp.github.io/LibreQR/](https://gabrigbxp.github.io/LibreQR/)
- **Repository**: [https://github.com/gabrigbxp/LibreQR](https://github.com/gabrigbxp/LibreQR)
- **Issues**: [https://github.com/gabrigbxp/LibreQR/issues](https://github.com/gabrigbxp/LibreQR/issues)

---

**Made with ❤️ for the open source community**
