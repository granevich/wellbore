# Shoetrack & Rathole Visualization - Testing Guide

## Overview
The wellbore schematic now includes visual indicators for **Shoe Track** (in casing) and **Rathole** (in open hole) sections.

## How to Test

### Step 1: Use Test Data
I've created a test CSV file with shoetrack and rathole data:
- **File**: `test-data-with-shoetrack-rathole.csv`
- **Location**: Root directory of the project

### Step 2: Load the Test File
1. Start the application (dev server should be running on http://localhost:5174)
2. Click "Choose File" button
3. Select `test-data-with-shoetrack-rathole.csv`
4. The calculator will process the data

### Step 3: View the Schematic
Scroll down to the **"Wellbore Schematic - Detailed Cross-Section"** section.

### Step 4: Check Console Logs
Open browser DevTools (F12) and check the Console tab. You should see:
```
Casing segment: {component: 'Casing', shoeTrackLength: 150, shoeTrackVolume: 12.5, hasShoeTrack: true}
Open Hole segment: {component: 'Open Hole', ratholeLength: 75, hasRathole: true}
```

## What to Look For

### Shoe Track (Yellow/Amber Section)
- **Location**: Bottom of the casing segment (first inner geometry)
- **Color**: Bright yellow (#FCD34D) with amber border
- **Pattern**: Dashed amber border
- **Label**: "SHOE TRACK" badge
- **Separator Line**: Dashed amber line marking the boundary
- **Length**: 150 ft (from test data)
- **Volume**: 12.5 bbl (from test data)

### Rathole (Brown Cross-Hatch Section)
- **Location**: Bottom of the open hole segment (last outer geometry)
- **Color**: Brown (#92400E)
- **Pattern**: Diagonal cross-hatch lines
- **Label**: "RATHOLE" badge
- **Separator Line**: Bold dashed brown line
- **Length**: 75 ft (from test data)
- **Note**: Excluded from volume calculation

### Hover Information
Hover over segments to see detailed info:
- **Casing**: Shows shoe track length and volume in amber box
- **Open Hole**: Shows rathole length in brown box with warning

## Test Data Details

The test CSV includes:
- **RatholeLength**: 75 ft (applied to Open Hole)
- **ShoeTrackLength**: 150 ft (applied to Casing)
- **ShoeTrackVolume**: 12.5 bbl (applied to Casing)

## Troubleshooting

### If You Don't See Shoetrack/Rathole:

1. **Check Console Logs**
   - Open DevTools (F12) → Console tab
   - Look for "Casing segment:" and "Open Hole segment:" logs
   - Verify `hasShoeTrack: true` and `hasRathole: true`

2. **Verify Data**
   - Ensure CSV has `ShoeTrackLength`, `ShoeTrackVolume`, and `RatholeLength` columns
   - Values must be > 0 to display
   - Check that ComponentType is exactly "Casing" or "Open Hole"

3. **Check Calculations**
   - The shoetrack/rathole must be smaller than the total segment length
   - Verify depths are correct

4. **Visual Indicators**
   - Shoe track appears at the BOTTOM of casing
   - Rathole appears at the BOTTOM of open hole
   - They may be small if the lengths are small relative to total depth

## Expected Behavior

### Calculations
- **Shoe Track**: Volume IS included in total circulated volume
- **Rathole**: Volume is NOT included in total circulated volume

### Visualization
- Both sections are clearly marked with distinct colors and patterns
- Separator lines show exact boundaries
- Labels appear when there's enough space
- Hover shows detailed information

## Legend
Check the legend on the right side of the schematic:
- **Special Sections** category shows both indicators
- Yellow box = Shoe Track
- Brown cross-hatch = Rathole

## Real Data Requirements

For your actual VIDA database data to show shoetrack/rathole:
1. SQL query must include `ShoeTrackLength`, `ShoeTrackVolume`, `RatholeLength` columns
2. These values must be populated in the database
3. Values must be > 0
4. Component types must match exactly: "Casing" and "Open Hole"

## Debug Mode

The console logs will help you verify:
- Whether data is being loaded correctly
- Whether conditions are being met (hasShoeTrack, hasRathole)
- What values are being used for visualization

Once you confirm it's working with test data, you can remove the console.log statements if desired.
