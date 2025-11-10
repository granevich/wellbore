# Tooltip References - Value Source Tracking

## Overview
Added interactive tooltips to all calculated values that show the complete reference chain - where each number comes from and how it was calculated.

## Features

### 1. **Hover-to-See-Source**
Every calculated value now has a tooltip that appears on hover, showing:
- Source data fields
- Calculation formula
- Step-by-step derivation
- Final result

### 2. **Visual Indicator**
All hoverable values have:
- `cursor-help` cursor (question mark pointer)
- Purple highlighting
- Consistent styling

## Tooltip Content by Value Type

### Inner Geometry Tooltips

#### Step 1: Capacity
```
Hover on: 0.0047 bbl/ft

Tooltip shows:
"Calculated using Inner Diameter (2.200") from geometry data. 
Formula: ID² / 1029.4 = 2.200² / 1029.4 = 0.0047 bbl/ft"
```

**Data Source**: `InnerDiameter` from geometry data

#### Step 2: Length
```
Hover on: 12000 ft

Tooltip shows:
"Calculated from measured depths: Bottom Depth (12000 ft) - Top Depth (0 ft) = 12000 ft. 
These depths come from the geometry data."
```

**Data Sources**: 
- `TopMeasuredDepth` from geometry data
- `BottomMeasuredDepth` from geometry data

#### Step 3: Volume
```
Hover on: 56.4 bbl

Tooltip shows:
"Calculated by multiplying Capacity (0.0047 bbl/ft from Step 1) × Length (12000 ft from Step 2) = 56.4 bbl"
```

**Data Sources**: 
- Capacity from Step 1 (calculated)
- Length from Step 2 (calculated)

#### Step 4: Shoe Track (if present)
```
Hover on: 2.5 bbl

Tooltip shows:
"Calculated from Shoe Track Length (19.7 ft) × Capacity (0.0099 bbl/ft) = 2.5 bbl. 
Shoe track data comes from pump schedule."
```

**Data Sources**:
- `ShoeTrackLength` from pump schedule
- Capacity from Step 1 (calculated)

### Outer Geometry Tooltips

#### Step 1: Base Capacity (Casing)
```
Hover on: 0.0177 bbl/ft

Tooltip shows:
"Calculated using Casing ID (8.600" from outer geometry) and Pipe OD (5.000" from Drill Pipe inner geometry). 
Formula: (8.600² - 5.000²) / 1029.4 = 0.0177 bbl/ft"
```

**Data Sources**:
- `InnerDiameter` from outer geometry (casing ID)
- `OuterDiameter` from inner geometry (pipe OD)

#### Step 1: Base Capacity (Open Hole)
```
Hover on: 0.0177 bbl/ft

Tooltip shows:
"Calculated using Hole Diameter (8.200" from outer geometry) and Pipe OD (7.000" from Casing inner geometry). 
Formula: (8.200² - 7.000²) / 1029.4 = 0.0177 bbl/ft"
```

**Data Sources**:
- `InnerDiameter` from outer geometry (hole diameter)
- `OuterDiameter` from inner geometry (pipe OD)

#### Step 2: Excess Factor (Open Hole only)
```
Hover on: 0.0212 bbl/ft

Tooltip shows:
"Calculated by applying Excess Factor (20.0% from outer geometry data) to Base Capacity (0.0177 bbl/ft from Step 1). 
Formula: 0.0177 × 1.20 = 0.0212 bbl/ft"
```

**Data Sources**:
- `AnnularExcess` from outer geometry data
- Base Capacity from Step 1 (calculated)

#### Step 2/3: Length
```
Hover on: 3200 ft

Tooltip shows:
"Calculated from overlap between outer geometry (Open Hole: 12300-15521.5 ft) and inner geometry (Casing: 12250-15500 ft). 
Effective range: 12300-15500 ft = 3200 ft"
```

**Data Sources**:
- `TopMeasuredDepth` and `BottomMeasuredDepth` from outer geometry
- `TopMeasuredDepth` and `BottomMeasuredDepth` from inner geometry
- Overlap calculation (Math.max/Math.min)

#### Step 2/3: Length with Rathole
```
Hover on: 3179 ft

Tooltip shows:
"Calculated from overlap between outer geometry (Open Hole: 12300-15521.5 ft) and inner geometry (Casing: 12250-15500 ft). 
Effective range: 12300-15500 ft = 3200 ft. 
Rathole (21.5 ft from job data) is subtracted, giving effective length: 3179 ft"
```

**Data Sources**:
- Overlap calculation (as above)
- `RatholeLength` from job data

#### Final Step: Volume
```
Hover on: 68.0 bbl

Tooltip shows:
"Calculated by multiplying Effective Capacity (0.0212 bbl/ft from previous step) × Length (3200 ft from previous step) = 68.0 bbl"
```

**Data Sources**:
- Effective Capacity from Step 2 (calculated)
- Length from Step 3 (calculated)

### Summary Tooltips

#### Segment Total
```
Hover on: 56.4 bbl

Tooltip shows:
"Sum of all pipe volumes in this segment. Calculated by adding all step results together: 56.4 bbl"
```

**Data Source**: Sum of all step volumes in segment

#### Total Inner Volume
```
Hover on: 91.2 bbl

Tooltip shows:
"Sum of all inner geometry volumes: Drill Pipe (56.4 bbl) + Liner (2.5 bbl) + Casing (32.3 bbl) = 91.2 bbl"
```

**Data Source**: Sum of all inner segment totals

#### Total Outer Volume
```
Hover on: 68.0 bbl

Tooltip shows:
"Sum of all outer geometry (annular) volumes: Open Hole (68.0 bbl) = 68.0 bbl"
```

**Data Source**: Sum of all outer segment totals

#### Grand Total
```
Hover on: 159.2 bbl

Tooltip shows:
"Final calculated total: Inner Volume (91.2 bbl) + Outer Volume (68.0 bbl) = 159.2 bbl. 
This is the total circulated mud volume for the wellbore."
```

**Data Sources**:
- Total Inner Volume (calculated)
- Total Outer Volume (calculated)

## Implementation Details

### Tooltip Component
```jsx
import { Tooltip } from 'primereact/tooltip';

// In component:
<Tooltip target=".result-tooltip-1-0" position="top" className="text-xs max-w-md" />
<p 
  className="result-tooltip-1-0 cursor-help"
  data-pr-tooltip="Tooltip content here"
>
  Value
</p>
```

### Tooltip Styling
- **Position**: Top (appears above the value)
- **Size**: `text-xs` (small, readable text)
- **Width**: `max-w-md` (medium max width for readability)
- **Cursor**: `cursor-help` (question mark pointer)

### Unique Identifiers
Each tooltip has a unique CSS class to avoid conflicts:
- Step results: `.result-tooltip-{stepIndex}-{calcIndex}`
- Shoe track: `.shoetrack-result-tooltip`
- Segment total: `.segment-total-tooltip`
- Inner total: `.inner-total-tooltip`
- Outer total: `.outer-total-tooltip`
- Grand total: `.grand-total-tooltip`

## Data Traceability Chain

### Example: Final Volume Calculation

```
User hovers on: 159.2 bbl (Grand Total)
  ↓
Tooltip: "Inner (91.2 bbl) + Outer (68.0 bbl)"
  ↓
User hovers on: 91.2 bbl (Inner Total)
  ↓
Tooltip: "Drill Pipe (56.4 bbl) + Liner (2.5 bbl) + Casing (32.3 bbl)"
  ↓
User hovers on: 56.4 bbl (Drill Pipe)
  ↓
Tooltip: "Capacity (0.0047 bbl/ft) × Length (12000 ft)"
  ↓
User hovers on: 0.0047 bbl/ft (Capacity)
  ↓
Tooltip: "ID (2.200" from geometry data) → 2.200² / 1029.4"
  ↓
SOURCE: InnerDiameter field in geometry data
```

## Benefits

1. **Full Transparency**: Users can trace any value back to its source data
2. **Audit Trail**: Complete calculation chain for verification
3. **Educational**: Helps users understand the calculation methodology
4. **Debugging**: Easy to identify where incorrect values originate
5. **Professional**: Meets industry standards for calculation documentation

## User Experience

### Visual Cues
- Purple highlighting indicates calculated values
- Question mark cursor on hover
- Smooth tooltip appearance
- Readable font size

### Interaction
1. User sees purple-highlighted value
2. User hovers over value
3. Tooltip appears showing source and calculation
4. User can hover on referenced values to see their sources
5. Complete traceability chain

## Testing Checklist

- [ ] All calculated values have tooltips
- [ ] Tooltips show correct source data
- [ ] Tooltips reference correct geometry fields
- [ ] Formulas in tooltips match actual calculations
- [ ] Tooltips appear on hover
- [ ] Tooltips are readable and well-formatted
- [ ] Tooltips work on all screen sizes
- [ ] Cursor changes to help icon on hover
- [ ] No tooltip conflicts or overlaps

## Future Enhancements

- Add click-to-pin tooltip functionality
- Add "Show All Sources" button
- Add export tooltip content to PDF
- Add visual diagram showing data flow
- Add link to jump to source data in table
- Add color coding for data vs. calculated values in tooltips
