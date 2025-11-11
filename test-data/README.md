# Wellbore Calculator Test Data

This directory contains comprehensive test data files representing real-world wellbore scenarios for VIDA cementing operations. Each file tests different aspects of the calculation engine.

## Test Files Overview

### 01_simple_vertical_well.json
**Scenario**: Basic vertical well - 5,500ft total depth
**Purpose**: Baseline test for simple wellbore geometry
**Key Features**:
- Single drill pipe string (5" OD, 0-5000ft)
- Single production casing (9 5/8" OD, 0-5000ft)
- Open hole section (8.75" ID, 5000-5500ft)
- Moderate annular excess (10%)

**Expected Results**:
- Inner volume: Drill pipe capacity × 5000ft
- Outer volume: Annular capacity (casing × drill pipe) + open hole section with 10% excess
- Total depth: 5500ft

---

### 02_complex_multi_string_with_shoetrack.json
**Scenario**: Multi-string vertical well with shoe track volumes - 8,600ft TD
**Purpose**: Test complex geometry with multiple casing strings and shoe tracks
**Key Features**:
- Drill pipe (5" OD, 0-8000ft) transitioning to drill collar (6.5" OD, 8000-8600ft)
- Two casing strings with shoe tracks:
  - Surface casing (13 3/8" OD, 0-3000ft, 40ft shoe track, 3.25 bbl volume)
  - Intermediate casing (9 5/8" OD, 3000-8000ft, 42ft shoe track, 1.85 bbl volume)
- Three open hole sections with varying annular excess (5%, 8%, 15%)

**Expected Results**:
- Shoe track volumes should be used directly (not calculated from capacity)
- Outer segments should split at inner geometry boundaries
- Different annular excess factors applied per section

---

### 03_horizontal_well.json
**Scenario**: Horizontal shale gas well - 10,300ft MD
**Purpose**: Test horizontal well configuration with liner
**Key Features**:
- Drill pipe (5" OD, 0-10000ft) + drill collar (4.75" OD, 10000-10300ft)
- Production casing (7" OD, 0-5000ft, 38ft shoe track, 0.95 bbl)
- Horizontal liner (4.75" OD, 5000-10300ft, 40ft shoe track, 0.52 bbl)
- Varying annular excess (12% upper section, 18% horizontal section)

**Expected Results**:
- Liner overlap handling with production casing
- Higher annular excess in horizontal section typical of shale formations
- Proper shoe track volume accounting for both casing and liner

---

### 04_deep_offshore_well.json
**Scenario**: Deep offshore Gulf of Mexico well - 19,200ft TD
**Purpose**: Test multi-stage casing program typical of deepwater drilling
**Key Features**:
- Drill pipe (5" OD, 0-18500ft) + heavy drill collar (8" OD, 18500-19200ft)
- Four casing strings with shoe tracks:
  - Conductor (30" OD, 0-1500ft, 45ft shoe track, 28.5 bbl)
  - Surface (20" OD, 1500-5000ft, 42ft shoe track, 12.8 bbl)
  - Intermediate (13 3/8" OD, 5000-10000ft, 40ft shoe track, 4.2 bbl)
  - Production (9 5/8" OD, 10000-18500ft, 40ft shoe track, 2.15 bbl)
- Five open hole sections with progressive annular excess (5% to 20%)

**Expected Results**:
- Complex annular volume calculations with multiple casing overlaps
- Large shoe track volumes for conductor and surface casings
- Progressive increase in annular excess with depth

---

### 05_production_completion.json
**Scenario**: Production completion with tubing and downhole equipment - 7,712ft TD
**Purpose**: Test completion equipment including tubing, packer, and screen
**Key Features**:
- Production tubing (2 7/8" OD, 0-7500ft) with couplings (3.668" OD)
- Production packer (4.75" OD, 7500-7512ft, 12ft long)
- Sand screen (4.5" OD, 7512-7712ft, 200ft)
- Two casing strings:
  - Intermediate (7" OD, 0-3000ft, 40ft shoe track, 1.25 bbl)
  - Production liner (5.5" OD, 3000-7712ft, 40ft shoe track, 0.75 bbl)
- Annular excess 10% and 15%

**Expected Results**:
- Small tubing volumes compared to casing
- Packer creates geometry change requiring segment split
- Screen section with different OD than tubing
- Annular volumes between tubing and casing

---

### 06_edge_cases_rathole_excess.json
**Scenario**: Edge cases testing rathole and high annular excess - 6,450ft TD
**Purpose**: Test boundary conditions and extreme values
**Key Features**:
- Drill pipe (5" OD, 0-6000ft) + drill collar (6.5" OD, 6000-6450ft)
- Single production casing (9 5/8" OD, 0-6000ft, 40ft shoe track, 1.95 bbl)
- Two open hole sections:
  - Upper: 8% annular excess (6000ft section)
  - Lower: **75ft rathole** + **35% annular excess** (450ft section)

**Expected Results**:
- Rathole length reduces effective open hole volume: `volume = capacity × (length - rathole) × (1 + excess/100)`
- High annular excess (35%) significantly increases volume
- Combined rathole + high excess tests both adjustments simultaneously

**Validation**:
- Lower section effective length: 450 - 75 = 375ft
- Volume should reflect 35% increase on reduced length

---

## Data Format

All files follow the VIDA database schema with these key fields:

### Common Fields (All Segments)
- `GeometryType`: "InnerGeometry" or "OuterGeometry"
- `ComponentType`: Drill Pipe, Casing, Liner, Open Hole, etc.
- `TopMeasuredDepth`, `BottomMeasuredDepth`, `Length`: Depth values in feet
- `InnerDiameter`: Inside diameter in inches
- `Grade`, `Weight`: Material properties

### Inner Geometry Specific
- `OuterDiameter`: Pipe OD in inches (required for annular calculations)
- `ShoeTrackLength`, `ShoeTrackVolume`: Shoe track data for casings

### Outer Geometry Specific
- `AnnularExcess`: Percentage for open hole washout/enlargement
- `RatholeLength`: Unusable length at bottom of open hole (in feet)

## Usage

1. Load any test file into the Wellbore Calculator
2. Review calculated results in the Results Table
3. Verify step-by-step calculations match expected behavior
4. Check visual representations in Schematic and Charts

## Expected Calculation Behavior

### Inner Volumes
Calculated independently per segment:
- Capacity = ID² / 1029.4 (bbl/ft)
- Volume = Capacity × Length

### Outer Volumes
Calculated with matching to inner segments:
- For casing annulus: (Casing_ID² - Pipe_OD²) / 1029.4 × Length
- For open hole: (Hole_ID² - Pipe_OD²) / 1029.4 × (Length - Rathole) × (1 + Excess/100)
- Segments split at inner geometry boundaries when one outer segment spans multiple inner segments

### Shoe Track Volumes
- If `ShoeTrackVolume` provided: Use value directly
- Otherwise: Calculate from capacity × shoe track length

## Testing Checklist

When validating calculations, verify:
- [ ] All inner segments calculated correctly
- [ ] Outer segments split at inner boundaries
- [ ] Correct pipe OD used for each annular segment
- [ ] Shoe track volumes applied correctly
- [ ] Annular excess factors applied only to open hole
- [ ] Rathole length reduces open hole volume
- [ ] Total volumes sum correctly
- [ ] Value source tracking shows correct inner segment references

## Realistic Values

These test files use industry-standard values:
- **Drill Pipe**: 5" OD, 19.5 ppf (most common)
- **Drill Collars**: 4.75" to 8" OD, high weight
- **Casings**: Standard API sizes (5.5", 7", 9 5/8", 13 3/8", 20", 30")
- **Annular Excess**: 5-20% typical, 35% extreme washout
- **Rathole**: 50-150ft typical, 75ft in test case
- **Shoe Track**: 38-45ft typical casing joint length

## Adding New Test Cases

To create additional test cases:
1. Follow the JSON schema in existing files
2. Ensure depth ranges are continuous or properly gapped
3. Include realistic material properties and grades
4. Document the scenario and expected results in this README
5. Test both normal and boundary conditions
