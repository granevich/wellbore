# Manual Data Entry Validation Guide

This document describes the comprehensive wellbore geometry validation system implemented for manual data entry.

## Overview

The validation system ensures that manually entered wellbore geometry data conforms to industry standards for both onshore and offshore oil & gas operations. It provides real-time feedback with three severity levels:

- **ERROR** (🔴): Critical issues that prevent data submission - must be fixed
- **WARNING** (⚠️): Questionable values outside typical ranges - should be reviewed
- **INFO** (ℹ️): Informational messages about unusual but acceptable configurations

## Industry Standards Reference

### Depth Specifications

- **Maximum Well Depth**: 35,000 ft (extreme deep wells)
- **Typical Onshore Depths**: 5,000 - 15,000 ft
- **Typical Offshore Depths**: 10,000 - 30,000 ft
- **Surface Casing Depth**: 300 - 5,000 ft
- **Conductor Casing Depth**: Up to 300 ft

### Drill Pipe (Inner Geometry)

**Outer Diameter**:
- Range: 2.375" - 7.625"
- Common sizes: 2⅜", 2⅞", 3½", 4", 4½", 5", 5½"

**Inner Diameter**:
- Range: 1.75" - 6.0"
- Depends on OD and wall thickness

**Wall Thickness**:
- Minimum: 0.2" (for structural integrity)

**Typical Depths**:
- Maximum: 30,000 ft

### Casing (Inner Geometry)

**Outer Diameter**:
- Range: 4.5" - 20.0"
- API Standard: 14 sizes from 4½" to 20"
- Common sizes: 4½", 5", 5½", 7", 9⅝", 13⅜", 16", 18⅝", 20"

**Surface Casing**:
- Typical size: 13⅜"
- Depths: 1,000 - 3,000 ft

**Production Casing**:
- Common sizes: 5½", 7", 9⅝"
- Depths: Up to 30,000 ft

**Shoe Track**:
- Length: Up to 200 ft (typical: 40-60 ft)
- Volume: Up to 50 bbl

### Liner (Inner Geometry)

**Outer Diameter**:
- Range: 4.5" - 13.375"
- Same size range as casing

**Typical Depths**:
- Starting depth: 3,000+ ft
- Bottom depth: Up to 30,000 ft

### Open Hole (Outer Geometry)

**Diameter**:
- Range: 6.0" - 36.0"
- Common sizes: 6", 6⅛", 7⅞", 8½", 8¾", 12¼", 17½", 26", 36"

**Clearance**:
- Minimum: 0.75" between hole diameter and casing OD
- Recommended: 1.5" - 2.0"

**Annular Excess**:
- Range: 0% - 50%
- Typical: 10% - 15%
- High: 20%+ (washouts, irregular formations)

**Rathole Length**:
- Range: 0 - 100 ft
- Typical: 20 - 40 ft

### Conductor/Outer Casing

**Diameter**:
- Range: 18" - 30"
- Conductor depth: Up to 300 ft

## Validation Rules

### 1. Single Segment Validations

#### Depth Validations
- ✅ Top MD must be ≥ 0
- ✅ Bottom MD must be > Top MD
- ✅ Length must equal Bottom MD - Top MD
- ⚠️ Warning if depth exceeds 35,000 ft

#### Diameter Validations
- ✅ Inner diameter must be > 0
- ✅ Outer diameter (inner geometry) must be > inner diameter
- ⚠️ Wall thickness should be ≥ 0.2"
- ⚠️ Diameters should be within typical ranges for component type

#### Component-Specific Validations

**Drill Pipe**:
- ⚠️ OD should be 2.375" - 7.625"
- ⚠️ ID should be 1.75" - 6.0"
- ℹ️ Info if depth exceeds 30,000 ft

**Casing**:
- ⚠️ OD should be 4.5" - 20.0"
- ℹ️ Surface casing typically uses larger sizes (9⅝", 13⅜")
- ✅ Shoe track length must be ≥ 0 and ≤ 200 ft
- ✅ Shoe track volume must be ≥ 0 and ≤ 50 bbl

**Liner**:
- ⚠️ OD should be 4.5" - 13.375"
- ℹ️ Liner typically starts deeper than 3,000 ft

**Open Hole**:
- ⚠️ Diameter should be 6.0" - 36.0"
- ⚠️ Annular excess should be 0% - 50%
- ℹ️ Info if annular excess > 30% (high)
- ⚠️ Rathole length should be 0 - 100 ft

### 2. Cross-Segment Validations

#### Depth Overlaps
- ✅ **ERROR**: Inner geometry segments cannot overlap
- ✅ **ERROR**: Outer geometry segments cannot overlap
- ⚠️ Warning for depth gaps > 100 ft

#### Telescoping
- ⚠️ Each inner string should be smaller than the previous one
- Ensures proper casing program design

#### Clearance Checks
- ✅ **ERROR**: Insufficient clearance < 0.75" between open hole and inner string
- ⚠️ Warning if clearance < 1.5" (tight fit)

#### Completeness
- ℹ️ Info if inner segments lack corresponding outer geometry (except drill pipe)

## User Interface Features

### Real-Time Validation

As you enter data in the form, validation occurs automatically and displays:

1. **Validation Results Panel** (appears when issues are detected):
   - Current Segment validation messages
   - Wellbore Configuration Issues (cross-segment)
   - Color-coded by severity

2. **Field-Level Error Messages**:
   - Red text below fields with critical errors
   - Prevents adding segment until fixed

3. **Suggested Common Sizes**:
   - Clickable chips showing industry-standard sizes
   - Appears below diameter fields
   - One-click to populate field

4. **Validation Summary Badges** (in footer):
   - 🔴 Errors count
   - ⚠️ Warnings count
   - ✅ Valid indicator

### Submission Controls

- **Add Segment Button**: Disabled if current segment has errors
- **Use This Data Button**: Disabled if:
  - No segments added
  - Any segment has errors
  - Cross-segment errors exist

## Example Validation Scenarios

### Scenario 1: Invalid Wall Thickness

**Input**:
- Inner Geometry - Casing
- OD: 5.0"
- ID: 4.95"

**Validation**:
- ⚠️ WARNING: Wall thickness (0.025") is very thin - typical minimum is 0.2"

### Scenario 2: Depth Overlap

**Segments**:
1. Inner Geometry - Drill Pipe (0 - 12,000 ft)
2. Inner Geometry - Casing (11,500 - 15,000 ft)

**Validation**:
- ✅ ERROR: Inner geometry segments overlap: Drill Pipe (0-12000 ft) and Casing (11500-15000 ft)

### Scenario 3: Poor Clearance

**Segments**:
- Open Hole: 8.5" ID (12,300 - 15,500 ft)
- Casing: 7.875" OD (12,000 - 15,000 ft)

**Validation**:
- ⚠️ WARNING: Tight clearance: Open hole (8.5" ID) and Casing (7.875" OD) - only 0.62" clearance

### Scenario 4: Non-Telescoping Casing

**Segments**:
1. Casing: 9.625" OD (0 - 5,000 ft)
2. Casing: 13.375" OD (5,000 - 10,000 ft)

**Validation**:
- ⚠️ WARNING: Inner geometry not telescoping properly: Casing (9.625" OD) followed by Casing (13.375" OD) - each string should be smaller

### Scenario 5: Extreme Depth

**Input**:
- Bottom MD: 38,500 ft

**Validation**:
- ⚠️ WARNING: Depth exceeds 35000 ft - extremely deep well

## Best Practices

### 1. Start with Job Metadata
Always fill in Job Code, Job Name, and Well Number before adding segments.

### 2. Build From Top to Bottom
Enter segments in order from surface to bottom hole:
- Conductor casing (if applicable)
- Surface casing
- Intermediate casing (if applicable)
- Production casing/liner

### 3. Use Suggested Sizes
Click on the common size chips to quickly populate standard values.

### 4. Review Warnings
While warnings don't prevent submission, they indicate unusual configurations that should be reviewed.

### 5. Fix Errors Before Proceeding
Red error messages must be resolved before you can add a segment or submit data.

### 6. Check Cross-Segment Validation
After adding multiple segments, review the "Wellbore Configuration Issues" section for:
- Overlaps
- Telescoping problems
- Clearance issues

## Technical Implementation

### Validation Module
Location: `src/utils/wellboreValidation.js`

**Functions**:
- `validateSegmentDimensions(segment)`: Validates single segment
- `validateAllSegments(segments)`: Cross-segment validation
- `getValidationSummary(allIssues)`: Calculates summary statistics
- `getSuggestedSizes(componentType, geometryType)`: Returns common sizes

**Constants**:
- `WELLBORE_SPECS`: Industry standard ranges
- `SEVERITY`: Error levels (ERROR, WARNING, INFO)

### Component Integration
Location: `src/components/ManualDataEntry.jsx`

**Features**:
- Real-time validation using React useEffect hooks
- Validation state management
- Visual feedback with PrimeReact components (Message, Badge, Chip)
- Prevention of invalid submissions

## References

- API (American Petroleum Institute) Standards
- IADC (International Association of Drilling Contractors) Guidelines
- Typical casing programs for onshore/offshore wells
- Industry best practices for wellbore design

## Support

For issues or questions about validation rules:
1. Check this documentation
2. Review the test data in `test-data/` folder
3. Examine example wellbore geometries
4. Consult with drilling engineering team for project-specific requirements

---

**Last Updated**: 2025-11-11
**Version**: 1.0.0
