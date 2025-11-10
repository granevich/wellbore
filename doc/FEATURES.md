# Wellbore Calculator - Feature Guide

## New Interactive Features

### 1. Step-by-Step Calculation Viewer

**Location**: Appears first after uploading data

**Features**:
- **Interactive Navigation**: Move through each calculation step with Previous/Next buttons
- **Auto-Play Mode**: Automatically advance through steps (2-second intervals)
- **Progress Tracking**: Visual progress bar showing completion percentage
- **Detailed Breakdowns**: Each step shows:
  - Formula used
  - Actual calculation with numbers
  - Result with units
  - Running totals

**Calculation Steps Include**:
1. **Introduction**: Overview of the calculation process
2. **Inner Geometry Segments**: 
   - Pipe capacity calculation
   - Length determination
   - Volume calculation
   - Shoe track addition (if applicable)
3. **Outer Geometry Segments**:
   - Base annular capacity
   - Excess factor application (for open hole)
   - Rathole adjustment (if present)
   - Final volume calculation
4. **Summary**: Complete breakdown with totals

**User Controls**:
- ⏮️ **Previous**: Go back one step
- ⏭️ **Next**: Advance one step
- ▶️ **Auto Play**: Automatically cycle through all steps
- 🔄 **Reset**: Return to the beginning

**Use Cases**:
- Educational: Learn how volumes are calculated
- Verification: Check calculation methodology
- Presentation: Show clients/team how results are derived
- Debugging: Identify where calculations may differ from expectations

---

### 2. Wellbore Schematic Visualization

**Location**: Appears after step-by-step calculation

**Features**:
- **Cross-Section View**: Visual representation of wellbore geometry
- **Depth Scale**: Accurate depth markers from surface to total depth
- **Color-Coded Segments**:
  - 🔵 Blue: Pipe/Casing (inner geometry)
  - 🟢 Green: Annulus in casing (outer geometry)
  - 🟠 Orange: Open hole sections
  - 💧 Light Blue: Flow path inside pipe
- **Interactive Hover**: 
  - Hover over any segment to see detailed information
  - Shows component type, depth range, diameters, and volume
- **Legend**: Clear explanation of colors and symbols
- **Real-time Stats**: Summary panel with key wellbore metrics

**Schematic Elements**:
- **Surface Indicator**: Shows wellhead location
- **Depth Axis**: Labeled with measured depths in feet
- **Center Line**: Reference line showing wellbore axis
- **Total Depth Marker**: Red dashed line at bottom
- **Proportional Segments**: Heights represent actual depth intervals

**Information Panel** (Right Side):
- **Legend**: Color key for all segment types
- **Hovered Segment Details**:
  - Component name
  - Geometry type (inner/outer)
  - Depth range
  - Diameters (ID/OD)
  - Calculated volume
- **Wellbore Statistics**:
  - Total depth
  - Number of segments
  - Total circulated volume

**Use Cases**:
- **Visual Understanding**: See how wellbore is constructed
- **Quality Check**: Verify geometry makes physical sense
- **Communication**: Share visual representation with stakeholders
- **Planning**: Understand where cement will be placed

---

## How to Use the Application

### Step 1: Upload Data
1. Click "Choose File" button
2. Select your `geometry_data.json` file
3. Application automatically parses and validates data

### Step 2: Review Summary Cards
- See total inner, outer, and circulated volumes at a glance
- Percentage breakdown shows distribution

### Step 3: Walk Through Calculations
- Use **Step-by-Step Calculation** to understand how each volume was calculated
- Click "Auto Play" for automatic progression
- Pause at any step to review details

### Step 4: Examine Wellbore Schematic
- Hover over segments to see detailed information
- Verify geometry configuration visually
- Check depth intervals and diameters

### Step 5: Analyze Charts
- **Pie Chart**: See inner vs outer volume distribution
- **Bar Chart**: Compare volumes across depth intervals

### Step 6: Review Detailed Tables
- Expand Inner/Outer geometry tables
- See all calculation parameters
- Verify capacity, length, and volume for each segment

### Step 7: Export Results
- Click "Export Results" to download JSON file
- Contains all calculations and metadata
- Use for reporting or further analysis

---

## Calculation Methodology

### Inner Geometry
```
Capacity (bbl/ft) = ID² / 1029.4
Volume = Capacity × Length
Total = Pipe Volume + Shoe Track Volume
```

### Outer Geometry - Casing
```
Capacity (bbl/ft) = (Casing_ID² - Pipe_OD²) / 1029.4
Volume = Capacity × Length
```

### Outer Geometry - Open Hole
```
Base Capacity = (Hole_Ø² - Pipe_OD²) / 1029.4
Effective Capacity = Base × (1 + Excess%/100)
Effective Length = Length - Rathole
Volume = Effective Capacity × Effective Length
```

### Total Circulated Volume
```
Total = Σ(Inner Volumes) + Σ(Outer Volumes)
```

---

## Data Requirements

### Required Fields
- `GeometryType`: "InnerGeometry" or "OuterGeometry"
- `ComponentType`: "Drill Pipe", "Casing", or "Open Hole"
- `TopMeasuredDepth`: Top depth (ft)
- `BottomMeasuredDepth`: Bottom depth (ft)
- `Length`: Segment length (ft)
- `InnerDiameter`: Inner diameter (in)

### Optional Fields
- `OuterDiameter`: Outer diameter (in)
- `AnnularExcess`: Excess percentage for open hole
- `RatholeLength`: Rathole length (ft)
- `ShoeTrackLength`: Shoe track length (ft)
- `ShoeTrackVolume`: Pre-calculated shoe track volume (bbl)
- `JobCode`, `JobName`, `WellNumber`: Job identification

---

## Tips for Best Results

### Data Preparation
1. Ensure all depths are in feet
2. Ensure all diameters are in inches
3. Verify segment continuity (no gaps or overlaps)
4. Include all relevant segments

### Using Step-by-Step
1. Start with Auto Play for overview
2. Pause on complex calculations to review
3. Use Previous/Next to compare segments
4. Take screenshots for documentation

### Using Schematic
1. Hover over segments to verify dimensions
2. Check that inner pipe fits within outer boundaries
3. Verify depth intervals match expectations
4. Use for visual QA before finalizing

### Troubleshooting
- **Segments not showing**: Check that all required fields are present
- **Incorrect volumes**: Verify diameters and depths are correct
- **Missing shoe track**: Only applies to casing, not drill pipe
- **Rathole not applied**: Check RatholeLength field in deepest open hole segment

---

## Technical Details

### Performance
- Handles up to 50 segments efficiently
- Real-time calculations (< 100ms)
- Smooth animations and transitions
- Responsive design for all screen sizes

### Browser Compatibility
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers supported

### Accessibility
- Keyboard navigation supported
- High contrast mode compatible
- Screen reader friendly labels
- Responsive touch controls

---

## Future Enhancements (Potential)

- Export schematic as PNG/SVG
- Print-friendly report generation
- Comparison mode for multiple jobs
- 3D wellbore visualization
- Animation of cement placement
- Custom color schemes
- Unit conversion (metric/imperial)
- Batch processing multiple files

---

## Support

For questions or issues:
1. Check this feature guide
2. Review README.md for setup instructions
3. Examine example data in `geometry_data.json`
4. Verify input data format matches requirements
