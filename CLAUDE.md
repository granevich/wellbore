# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Wellbore Volume Calculator - A React-based application for calculating circulated mud volumes from wellbore geometry data for VIDA cementing operations. Built as both a web application (Vite) and desktop application (Electron).

## Development Commands

### Web Application
- `npm run dev` - Start Vite development server on http://localhost:5173
- `npm run build` - Build production bundle to `dist/`
- `npm run preview` - Preview production build locally

### Electron Desktop Application
- `npm run electron` - Launch Electron app (requires built dist/)
- `npm run electron:dev` - Run concurrent dev server + Electron
- `npm run electron:build` - Build + package desktop app
- `npm run dist` - Build for all platforms (macOS, Windows, Linux)
- `npm run dist:mac` - Build macOS DMG and ZIP
- `npm run dist:win` - Build Windows NSIS installer and portable
- `npm run dist:linux` - Build Linux AppImage and DEB

Desktop builds output to `release/` directory.

## Architecture

### Data Flow
1. **Input**: Users upload JSON or CSV files containing wellbore geometry segments from VIDA database
2. **Processing**: Core calculation engine (`src/utils/calculations.js`) processes segments:
   - Separates InnerGeometry (drill pipe, casing inside) from OuterGeometry (annulus in casing, open hole)
   - Matches inner/outer segments by depth overlap to use correct pipe OD for annular calculations
   - Handles special cases: shoe track volumes, rathole adjustments, annular excess factors
3. **Output**: Detailed calculation results with step-by-step breakdowns

### Key Calculation Logic

**Volume Calculation Strategy** (src/utils/calculations.js:147-247):
- Inner volumes calculated independently per segment
- Outer volumes require matching to overlapping inner segments to get correct pipe OD
- Critical: One outer segment may span multiple inner segments (e.g., open hole across multiple drill pipe sections)
- Solution: Split outer segments at inner geometry boundaries, calculate each sub-segment with appropriate pipe OD

**Important Formulas**:
- Pipe capacity: `ID² / 1029.4` (bbl/ft)
- Annular capacity: `(OD² - ID²) / 1029.4` (bbl/ft)
- Open hole volume: `baseCapacity × (1 + excessFactor/100) × (length - rathole)`
- Casing shoe track: May have pre-calculated volume or calculate from capacity × length

### Component Structure

**Main Components**:
- `WellboreCalculator.jsx` - Root component, file upload, overall layout
- `ResultsTable.jsx` - Expandable tables showing calculation details
- `StepByStepCalculation.jsx` - Interactive walkthrough with auto-play
- `WellboreSchematic.jsx` - Visual cross-section of wellbore
- `VolumeChart.jsx` - Pie chart for inner/outer distribution
- `DepthProfile.jsx` - Bar chart by depth
- `HelpDocumentation.jsx` - Modal with embedded user documentation

**Calculation Engine**:
- `src/utils/calculations.js` - Pure functions for all volume calculations

### Styling

Uses Tailwind CSS with custom VIDA/Halliburton brand colors defined in `tailwind.config.js`:
- Primary: `#ED171F` (Halliburton red)
- Dark theme: vida-gray-900, vida-gray-800
- Access via classes: `bg-vida-primary`, `text-vida-gray-300`, etc.

PrimeReact components for UI controls (buttons, panels, messages).

## Data Format

### Required JSON/CSV Fields
**All segments**:
- `GeometryType`: "InnerGeometry" or "OuterGeometry"
- `ComponentType`: "Drill Pipe", "Casing", "Open Hole", etc.
- `TopMeasuredDepth`, `BottomMeasuredDepth`, `Length` (feet)
- `InnerDiameter` (inches)

**Inner geometry**:
- `OuterDiameter` (inches)
- `ShoeTrackLength`, `ShoeTrackVolume` (optional, casing only)

**Outer geometry**:
- `AnnularExcess` (percentage, optional for open hole)
- `RatholeLength` (feet, optional)

### Data Source
Application includes SQL query template (in WellboreCalculator.jsx:279-440) to extract geometry from VIDA database. Query joins InnerGeometry, InnerStringGeometry, and OuterGeometry tables with job metadata.

## File Organization

```
src/
├── components/          # React components
├── utils/               # Calculation engine
├── docs/                # In-app help documentation (markdown)
├── main.jsx            # React entry point
├── index.css           # Global styles

doc/                    # Developer documentation
dist/                   # Build output (web)
release/                # Build output (electron)
electron.js             # Electron main process
```

## Testing

No automated test suite currently. Manual testing:
1. Use sample files in parent directory or `test-data/`
2. Verify calculations against known results
3. Check visual rendering of schematic and charts
4. Test CSV and JSON import

## Important Implementation Details

### Geometry Overlap Handling
When calculating outer volumes, the code finds ALL overlapping inner segments and creates sub-segments at boundaries (src/utils/calculations.js:164-212). This ensures accurate annular volume calculations when inner geometry changes (e.g., drill pipe transitions to casing) within an outer segment's depth range.

### Value Source Tracking
Results include metadata about which inner segment influenced each outer calculation (`innerComponent`, `innerSegmentId`) for debugging and verification.

### Electron Integration
- `electron.js` creates BrowserWindow, loads either dev server or built files
- Dev mode auto-opens DevTools
- Icon, window size, and title configured for desktop UX

## Dependencies

**Core**: React 18, Vite 5, Electron 39
**UI**: Tailwind CSS, PrimeReact 10, Lucide React
**Charting**: Recharts 2
**Build**: electron-builder, concurrently, wait-on