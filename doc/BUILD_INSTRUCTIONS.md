# Build Instructions for Developers

## 🏗️ Building Desktop Applications

This guide explains how to create installable desktop applications for Windows, Mac, and Linux.

---

## Prerequisites

1. **Node.js** (v16 or higher)
2. **npm** (comes with Node.js)
3. **Git** (optional, for version control)

---

## Quick Start

### 1. Install Dependencies
```bash
cd wellbore-calculator-app
npm install
```

### 2. Test in Development Mode
```bash
# Run as Electron app in development
npm run electron:dev
```

This will:
- Start the Vite dev server
- Launch the Electron window
- Enable hot-reload for development

### 3. Build for Production

#### Build for All Platforms:
```bash
npm run dist
```

#### Build for Specific Platform:
```bash
# Mac only
npm run dist:mac

# Windows only
npm run dist:win

# Linux only
npm run dist:linux
```

---

## 📦 Output Files

After building, find your installers in the `release/` directory:

### Windows:
- `Wellbore-Calculator-Setup-1.0.0.exe` - Installer
- `Wellbore-Calculator-1.0.0-portable.exe` - Portable version

### Mac:
- `Wellbore-Calculator-1.0.0.dmg` - Disk image
- `Wellbore-Calculator-1.0.0-mac.zip` - Zipped app

### Linux:
- `Wellbore-Calculator-1.0.0.AppImage` - Universal Linux app
- `wellbore-calculator_1.0.0_amd64.deb` - Debian/Ubuntu package

---

## 🎨 Customization

### Change App Icon

1. Create icons in these formats:
   - **Windows**: 256x256 PNG or ICO
   - **Mac**: 512x512 PNG or ICNS
   - **Linux**: 512x512 PNG

2. Place icon file at `public/icon.png`

3. Rebuild the application

### Change App Name

Edit `package.json`:
```json
{
  "name": "your-app-name",
  "productName": "Your App Display Name",
  "build": {
    "appId": "com.yourcompany.yourapp"
  }
}
```

### Change Version

Edit `package.json`:
```json
{
  "version": "1.0.1"
}
```

---

## 🔧 Advanced Configuration

### Electron Builder Options

Edit the `build` section in `package.json`:

```json
"build": {
  "appId": "com.wellbore.calculator",
  "productName": "Wellbore Calculator",
  "directories": {
    "output": "release"
  },
  "files": [
    "dist/**/*",
    "electron.js",
    "package.json"
  ],
  "mac": {
    "target": ["dmg", "zip"],
    "category": "public.app-category.productivity"
  },
  "win": {
    "target": ["nsis", "portable"]
  },
  "linux": {
    "target": ["AppImage", "deb"],
    "category": "Utility"
  }
}
```

### Code Signing (Optional)

For production releases, consider code signing:

#### Mac:
```json
"mac": {
  "identity": "Developer ID Application: Your Name (TEAM_ID)"
}
```

#### Windows:
```json
"win": {
  "certificateFile": "path/to/cert.pfx",
  "certificatePassword": "your-password"
}
```

---

## 🚀 Distribution

### Option 1: Direct Distribution
1. Build the application
2. Upload installers to your file server
3. Share download links with users

### Option 2: GitHub Releases
1. Create a GitHub repository
2. Tag a release: `git tag v1.0.0`
3. Push tag: `git push origin v1.0.0`
4. Upload built files to GitHub Releases

### Option 3: Internal Server
1. Set up a web server (Apache, Nginx, IIS)
2. Build the web version: `npm run build`
3. Copy `dist/` folder to server
4. Configure server to serve the application

---

## 🐛 Troubleshooting

### Build Fails on Mac
- Install Xcode Command Line Tools:
  ```bash
  xcode-select --install
  ```

### Build Fails on Windows
- Install Windows Build Tools:
  ```bash
  npm install --global windows-build-tools
  ```

### Build Fails on Linux
- Install required packages:
  ```bash
  sudo apt-get install -y libgtk-3-dev libnotify-dev libgconf-2-4 libnss3 libxss1 libasound2
  ```

### Large File Size
- The app includes Chromium (Electron), so it's ~100-150 MB
- This is normal for Electron apps
- Consider using ASAR packaging to reduce size slightly

### "Module not found" Errors
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

---

## 📊 Build Scripts Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server only |
| `npm run build` | Build web version for production |
| `npm run electron` | Run Electron with built files |
| `npm run electron:dev` | Run Electron in development mode |
| `npm run electron:build` | Build Electron app (current platform) |
| `npm run dist` | Build for all platforms |
| `npm run dist:mac` | Build for macOS |
| `npm run dist:win` | Build for Windows |
| `npm run dist:linux` | Build for Linux |

---

## 🔄 CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/build.yml`:

```yaml
name: Build

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [macos-latest, windows-latest, ubuntu-latest]
    
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - run: npm install
      - run: npm run electron:build
      
      - uses: actions/upload-artifact@v2
        with:
          name: ${{ matrix.os }}-build
          path: release/
```

---

## 📝 Release Checklist

Before releasing a new version:

- [ ] Update version in `package.json`
- [ ] Test on all target platforms
- [ ] Update CHANGELOG.md
- [ ] Build for all platforms
- [ ] Test installers
- [ ] Create release notes
- [ ] Upload to distribution channel
- [ ] Notify users

---

## 🆘 Support

For build issues:
- Check [Electron Builder docs](https://www.electron.build/)
- Check [Vite docs](https://vitejs.dev/)
- Search GitHub issues
- Contact the development team

---

## 📚 Additional Resources

- **Electron Documentation**: https://www.electronjs.org/docs
- **Electron Builder**: https://www.electron.build/
- **Vite Documentation**: https://vitejs.dev/
- **React Documentation**: https://react.dev/

---

## ✨ Tips

1. **Test builds on actual target platforms** before distributing
2. **Use semantic versioning** (MAJOR.MINOR.PATCH)
3. **Keep dependencies updated** for security
4. **Document breaking changes** in release notes
5. **Provide sample data** with each release

---

Happy Building! 🚀
