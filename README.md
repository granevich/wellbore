# Wellbore Volume Calculator

A modern React-based web application for calculating circulated mud volumes from wellbore geometry data. Built for VIDA cementing operations.

## Features

- **JSON Data Import**: Upload wellbore geometry data in JSON format
- **Automatic Calculations**: 
  - Inner geometry volumes (drill pipe/casing)
  - Outer geometry volumes (annulus in casing and open hole)
  - Total circulated volume
- **🎯 Step-by-Step Calculation Viewer** (NEW):
  - Interactive walkthrough of every calculation step
  - Auto-play mode with manual navigation
  - Shows formulas, calculations, and results
  - Progress tracking and visual indicators
- **🏗️ Interactive Wellbore Schematic** (NEW):
  - Visual cross-section of wellbore geometry
  - Color-coded segments (pipe, casing, open hole)
  - Hover for detailed segment information
  - Depth scale and dimensional accuracy
- **Interactive Visualizations**:
  - Pie chart showing inner/outer volume distribution
  - Bar chart showing volumes by depth
- **Detailed Results Tables**:
  - Expandable tables with full calculation breakdowns
  - Shows capacity, length, excess factors, and rathole adjustments
- **Export Functionality**: Download calculated results as JSON
- **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

- **React 18**: Modern UI framework
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization library
- **Lucide React**: Beautiful icon set

## Installation

1. Navigate to the project directory:
```bash
cd wellbore-calculator-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to the URL shown (typically `http://localhost:5173`)

## Usage

### 1. Upload Geometry Data

Click "Choose File" and select a JSON file containing wellbore geometry segments. The file should have this structure:

```json
[
  {
    "JobCode": "H033539",
    "JobName": "8-1/2'' Open Hole KOP",
    "WellNumber": "BN3i1",
    "GeometryType": "InnerGeometry",
    "ComponentType": "Drill Pipe",
    "TopMeasuredDepth": 0.0,
    "BottomMeasuredDepth": 3011.0,
    "InnerDiameter": 5.153,
    "OuterDiameter": 5.875,
    "Length": 3011.0,
    ...
  },
  ...
]
```

### 2. View Results

The application automatically calculates and displays:

- **Summary Cards**: Total inner, outer, and circulated volumes
- **Step-by-Step Calculation**: Interactive walkthrough of all calculations with auto-play
- **Wellbore Schematic**: Visual cross-section with hover details
- **Volume Distribution Chart**: Pie chart showing percentage breakdown
- **Depth Profile Chart**: Bar chart showing volumes by depth intervals
- **Detailed Tables**: Complete calculation breakdowns with all parameters

### 3. Export Results

Click "Export Results" to download a JSON file containing:
- Job information
- Summary totals
- Detailed calculations for all segments

## Calculation Methodology

The application implements the following formulas:

### Pipe Capacity
```
Capacity (bbl/ft) = ID² / 1029.4
```

### Annular Capacity
```
Capacity (bbl/ft) = (Outer_Diameter² - Inner_Diameter²) / 1029.4
```

### Open Hole with Excess
```
Effective_Capacity = Base_Capacity × (1 + AnnularExcess/100)
Effective_Length = Length - RatholeLength
Volume = Effective_Capacity × Effective_Length
```

### Total Circulated Volume
```
Total = Inner_Volume + Outer_Volume
```

## Input Data Requirements

### Required Fields (All Segments)
- `GeometryType`: "InnerGeometry" or "OuterGeometry"
- `ComponentType`: "Drill Pipe", "Casing", or "Open Hole"
- `TopMeasuredDepth`: Top depth in feet
- `BottomMeasuredDepth`: Bottom depth in feet
- `Length`: Segment length in feet
- `InnerDiameter`: Inner diameter in inches

### Additional Fields
- `OuterDiameter`: Required for inner geometry and casing outer geometry
- `AnnularExcess`: Percentage excess for open hole (optional, default 0)
- `RatholeLength`: Length of rathole in feet (optional)
- `ShoeTrackLength`: Length of shoe track in feet (optional, casing only)
- `ShoeTrackVolume`: Pre-calculated shoe track volume (optional, casing only)

### Job Information (Optional)
- `JobCode`: Job identifier
- `JobName`: Job description
- `WellNumber`: Well identifier

## Example Data

The `geometry_data.json` file in the parent directory contains a complete example from Job H033539 (Well BN3i1).

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready for deployment to any static hosting service.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT

## Documentation

- **QUICK_START.md**: Fast-track guide to get started in minutes
- **FEATURES.md**: Detailed guide to all features including step-by-step and schematic viewers
- **README.md**: This file - comprehensive overview and technical details
- **../wellbore-circulated-mud-volume-calculations.md**: Calculation methodology reference

## Support

For issues or questions:
1. Check **QUICK_START.md** for common workflows
2. Review **FEATURES.md** for detailed feature documentation
3. Refer to the wellbore geometry calculation documentation in the parent directory
4. Verify your input data matches the required format
