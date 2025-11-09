# Wellbore Circulated Mud Volume Calculations

## Document Purpose

This document provides step-by-step calculation procedures for determining circulated mud volumes in wellbore geometry. These calculations are essential for cementing operations, displacement planning, and pump scheduling.

## Target Audience

Software developers implementing volume calculation logic for VIDA cementing operations.

---

## Table of Contents

- [1. Overview](#1-overview)
- [2. Section 1: Inner Geometry Volumes](#2-section-1-inner-geometry-volumes)
- [3. Section 2: Outer Geometry Volumes](#3-section-2-outer-geometry-volumes)
- [4. Section 3: Total Circulated Volume](#4-section-3-total-circulated-volume)
- [5. Rathole and Shoe Track Considerations](#5-rathole-and-shoe-track-considerations)
- [6. Worked Example](#6-worked-example)
- [7. Implementation Reference](#7-implementation-reference)

---

## 1. Overview

**Circulated mud volume** represents the total volume of the wellbore system that fluids occupy during cementing operations:

- **Inner Geometry**: Flow path inside the casing (where cement is pumped down)
- **Outer Geometry**: Annular space between casing and formation/previous casing (where cement is placed)

**Formula**:
```
Total_Circulated_Volume = Inner_Volume + Outer_Volume
```

---

## 2. Section 1: Inner Geometry Volumes

Inner geometry includes all volumes inside the pipe string (drill pipe or casing).

### 2.1 Pipe Internal Volume

**Formula**:
```
Pipe_Volume = Capacity × Length

Where:
  Capacity (bbl/ft) = ID² / 1029.4
  Length = BottomMeasuredDepth - TopMeasuredDepth
```

**Production Example** (Job H033539, Well BN3i1):

This job has two drill pipe segments:

**Segment 1**: Drill Pipe 5-7/8"
```
ID: 5.153"
Depth: 0 - 3,011 ft
Length: 3,011 ft

Capacity = (5.153)² / 1029.4 = 0.0258 bbl/ft
Volume = 0.0258 × 3,011 = 77.7 bbl
```

**Segment 2**: Drill Pipe 4-1/2"
```
ID: 3.826"
Depth: 3,011 - 10,800 ft
Length: 7,789 ft

Capacity = (3.826)² / 1029.4 = 0.0142 bbl/ft
Volume = 0.0142 × 7,789 = 110.6 bbl
```

### 2.2 Shoe Track Volume

**Definition**: Volume inside casing between float collar and shoe. Must be filled with cement.

**Note**: Shoe track applies only to **casing cementing jobs**, not drilling operations with drill pipe.

**Formula**:
```
Method A (Preferred): Use provided ShoeTrackVolume if available
Method B: Calculate = (ID² / 1029.4) × ShoeTrackLength
```

**Production Data Note**: Job H033539 is a drilling operation with drill pipe, so ShoeTrackLength and ShoeTrackVolume are null. For casing jobs, typical shoe track range is 40-90 ft (1-2 casing joints).

### 2.3 Total Inner Volume

**For Production Example (H033539)**:
```
Total_Inner = Pipe_Segment_1 + Pipe_Segment_2 + Shoe_Track
            = 77.7 + 110.6 + 0 = 188.3 bbl
```

**For Casing Jobs** (when shoe track is present):
```
Total_Inner = Casing_Volume + Shoe_Track_Volume
```

---

## 3. Section 2: Outer Geometry Volumes

Outer geometry represents annular space where cement achieves zonal isolation.

### 3.1 Annulus in Previous Casing

**Formula**:
```
Volume = Capacity × Length

Where:
  Capacity = (Previous_Casing_ID² - Current_Pipe_OD²) / 1029.4
```

**Production Example** (Job H033539):

The wellbore has 9-5/8" casing from 0-8,400 ft, with two drill pipe segments running through it:

**Annulus around Drill Pipe Segment 1** (0-3,011 ft):
```
Previous Casing ID: 8.681"
Drill Pipe OD: 5.875"
Length: 3,011 ft

Capacity = (8.681² - 5.875²) / 1029.4
         = (75.359 - 34.516) / 1029.4
         = 0.0397 bbl/ft

Volume = 0.0397 × 3,011 = 119.5 bbl
```

**Annulus around Drill Pipe Segment 2** (3,011-8,400 ft):
```
Previous Casing ID: 8.681"
Drill Pipe OD: 4.5"
Length: 8,400 - 3,011 = 5,389 ft

Capacity = (8.681² - 4.5²) / 1029.4
         = (75.359 - 20.25) / 1029.4
         = 0.0535 bbl/ft

Volume = 0.0535 × 5,389 = 288.3 bbl
```

### 3.2 Annulus in Open Hole

**Formula**:
```
Volume = Effective_Capacity × Effective_Length

Where:
  Base_Capacity = (Hole_Diameter² - Pipe_OD²) / 1029.4
  Effective_Capacity = Base_Capacity × (1 + AnnularExcess/100)
  Effective_Length = Length - RatholeLength
```

**Production Example** (Job H033539):

**Open Hole Section** (8,400-10,800 ft):
```
Hole Diameter: 8.5"
Drill Pipe OD: 4.5"
Length: 2,400 ft
Annular Excess: 10%
Rathole: 0 ft (null in data)

Base_Capacity = (8.5² - 4.5²) / 1029.4
              = (72.25 - 20.25) / 1029.4
              = 0.0505 bbl/ft

Effective_Capacity = 0.0505 × 1.10 = 0.0556 bbl/ft

Volume = 0.0556 × 2,400 = 133.4 bbl
```

**Key Points**:
- Annular excess accounts for washouts (typical: 10-50%)
- Hole diameter is stored in `InnerDiameter` field for Open Hole segments
- `OuterDiameter` is null for open hole

### 3.3 Total Outer Volume

**Production Example** (Job H033539):
```
Total_Outer = Annulus_Segment_1 + Annulus_Segment_2 + Open_Hole
            = 119.5 + 288.3 + 133.4 = 541.2 bbl
```

Breakdown:
- Annulus in casing (0-3,011 ft): 119.5 bbl
- Annulus in casing (3,011-8,400 ft): 288.3 bbl
- Annulus in open hole (8,400-10,800 ft): 133.4 bbl

---

## 4. Section 3: Total Circulated Volume

### 4.1 Combined System Volume

**Production Example** (Job H033539, Well BN3i1):
```
Total_Circulated_Volume = Total_Inner + Total_Outer
                        = 188.3 + 541.2
                        = 729.5 bbl
```

### 4.2 Volume Distribution

**Job H033539 - 8-1/2" Open Hole KOP**:

| Component | Volume (bbl) | Percentage |
|-----------|--------------|------------|
| **Inner Geometry** | | |
| Drill Pipe 5-7/8" (0-3,011 ft) | 77.7 | 10.6% |
| Drill Pipe 4-1/2" (3,011-10,800 ft) | 110.6 | 15.2% |
| Shoe Track | 0.0 | 0.0% |
| **Inner Subtotal** | **188.3** | **25.8%** |
| **Outer Geometry** | | |
| Annulus in 9-5/8" (DP 5-7/8") | 119.5 | 16.4% |
| Annulus in 9-5/8" (DP 4-1/2") | 288.3 | 39.5% |
| Open Hole 8-1/2" (with 10% excess) | 133.4 | 18.3% |
| **Outer Subtotal** | **541.2** | **74.2%** |
| **TOTAL** | **729.5** | **100.0%** |

### 4.3 Practical Applications

**Cement Job Planning**:
```
Total Cement Required = Outer_Volume + Safety_Margin
Displacement Volume = Inner_Volume - Excess_in_Casing
```

**Returns Monitoring**:
```
Expected_Returns = Volume_Pumped - Inner_Volume
```

**Pump Time Estimation**:
```
Time (min) = Total_Volume (bbl) / Pump_Rate (bbl/min)

Production Example: 729.5 bbl / 8 bbl/min = 91 min (1.5 hours)
```

---

## 5. Rathole and Shoe Track Considerations

### 5.1 Shoe Track

**Location**: Inside casing, from float collar to shoe

**Purpose**:
- Retains cement to prevent backflow
- Allows pressure testing
- Provides mechanical strength

**Volume Calculation**:
```
Priority 1: Use ShoeTrackVolume if provided in segment data
Priority 2: Calculate = (ID² / 1029.4) × ShoeTrackLength
```

**Important**:
- ALWAYS included in total cement volume
- Typical length: 40-90 ft (1-2 joints)
- Must be added to annular volume

### 5.2 Rathole

**Location**: Below casing shoe in open hole

**Purpose**:
- Casing space-out adjustment
- Tool clearance
- Cement displacement space

**Critical Rules**:
- Rathole is NOT cemented
- Must be subtracted from cemented open hole length
- Typical length: 3-5 ft in ERD wells
- Found in deepest OuterGeometry Open Hole segment

**Impact on Calculation**:
```
Cemented_Length = Total_Length - RatholeLength
Cemented_Volume = Capacity × Cemented_Length
```

**Example**:
```
Open Hole Length: 16,271 ft
Rathole: 3 ft
Cemented Length: 16,271 - 3 = 16,268 ft

Volume Difference: 0.0449 × 3 = 0.13 bbl
```

**Implementation**:
```pseudocode
if segment.RatholeLength is not null:
    effectiveLength = segment.Length - segment.RatholeLength
else:
    effectiveLength = segment.Length
```

---

## 6. Worked Example

### Production Data: Job H033539, Well BN3i1

**Job Details**:
- Job Code: H033539
- Job Name: 8-1/2" Open Hole KOP
- Well: BN3i1
- Operation Type: Drilling (Drill Pipe)

**Inner Geometry**:
- **Segment 1**: Drill Pipe 5-7/8" (OD 5.875", ID 5.153"), 0-3,011 ft
- **Segment 2**: Drill Pipe 4-1/2" (OD 4.5", ID 3.826"), 3,011-10,800 ft
- Shoe Track: None (drilling operation)

**Outer Geometry**:
- **Segment 1**: Previous 9-5/8" casing (ID 8.681"), 0-8,400 ft
- **Segment 2**: Open hole 8-1/2" (8.5"), 8,400-10,800 ft (2,400 ft), 10% excess
- Rathole: None (null in data)

### Step-by-Step Calculation

#### Inner Volumes

**Drill Pipe Segment 1** (5-7/8", 0-3,011 ft):
```
ID = 5.153"
Length = 3,011 ft

Capacity = (5.153)² / 1029.4 = 26.554 / 1029.4 = 0.0258 bbl/ft
Volume = 0.0258 × 3,011 = 77.7 bbl
```

**Drill Pipe Segment 2** (4-1/2", 3,011-10,800 ft):
```
ID = 3.826"
Length = 10,800 - 3,011 = 7,789 ft

Capacity = (3.826)² / 1029.4 = 14.638 / 1029.4 = 0.0142 bbl/ft
Volume = 0.0142 × 7,789 = 110.6 bbl
```

**Shoe Track**:
```
Volume = 0.0 bbl (not applicable for drilling operations)
```

**Inner Total**: 77.7 + 110.6 + 0.0 = **188.3 bbl**

#### Outer Volumes

**Annulus Segment 1** (DP 5-7/8" in 9-5/8" casing, 0-3,011 ft):
```
Prev Casing ID = 8.681"
Drill Pipe OD = 5.875"
Length = 3,011 ft

Capacity = (8.681² - 5.875²) / 1029.4
         = (75.359 - 34.516) / 1029.4
         = 40.843 / 1029.4
         = 0.0397 bbl/ft

Volume = 0.0397 × 3,011 = 119.5 bbl
```

**Annulus Segment 2** (DP 4-1/2" in 9-5/8" casing, 3,011-8,400 ft):
```
Prev Casing ID = 8.681"
Drill Pipe OD = 4.5"
Length = 8,400 - 3,011 = 5,389 ft

Capacity = (8.681² - 4.5²) / 1029.4
         = (75.359 - 20.25) / 1029.4
         = 55.109 / 1029.4
         = 0.0535 bbl/ft

Volume = 0.0535 × 5,389 = 288.3 bbl
```

**Annulus Segment 3** (DP 4-1/2" in Open Hole 8-1/2", 8,400-10,800 ft):
```
Hole Diameter = 8.5"
Drill Pipe OD = 4.5"
Length = 10,800 - 8,400 = 2,400 ft
Annular Excess = 10%
Rathole = 0 ft (null)

Base Capacity = (8.5² - 4.5²) / 1029.4
              = (72.25 - 20.25) / 1029.4
              = 52.00 / 1029.4
              = 0.0505 bbl/ft

Effective Capacity = 0.0505 × 1.10 = 0.0556 bbl/ft
Length = 2,400 - 0 = 2,400 ft
Volume = 0.0556 × 2,400 = 133.4 bbl
```

**Total Outer Volume**: 119.5 + 288.3 + 133.4 = **541.2 bbl**

#### Total Circulated Volume

```
Total = Inner Volume + Outer Volume
      = 188.3 + 541.2
      = 729.5 bbl
```

---

## 7. Implementation Reference

### Core Algorithm

```pseudocode
function calculateCirculatedVolume(segments):
    // Get casing parameters
    casing = find(segments, GeometryType="InnerGeometry", ComponentType="Casing")
    casingID = casing.InnerDiameter
    casingOD = casing.OuterDiameter
    
    // Calculate Inner Volume
    innerVolume = calculateInnerVolume(casing)
    
    // Calculate Outer Volume
    outerVolume = 0
    outerSegments = filter(segments, GeometryType="OuterGeometry")
    
    for segment in outerSegments:
        if segment.ComponentType == "Casing":
            outerVolume += calculateAnnulusInCasing(segment, casingOD)
        else if segment.ComponentType == "Open Hole":
            outerVolume += calculateAnnulusInOpenHole(segment, casingOD)
    
    return {
        inner: innerVolume,
        outer: outerVolume,
        total: innerVolume + outerVolume
    }

function calculateInnerVolume(casing):
    capacity = (casing.InnerDiameter ** 2) / 1029.4
    
    // Casing volume (excluding shoe track)
    length = casing.BottomMeasuredDepth
    if casing.ShoeTrackLength: length -= casing.ShoeTrackLength
    casingVol = capacity * length
    
    // Shoe track volume
    shoeTrackVol = 0
    if casing.ShoeTrackVolume:
        shoeTrackVol = casing.ShoeTrackVolume
    else if casing.ShoeTrackLength:
        shoeTrackVol = capacity * casing.ShoeTrackLength
    
    return casingVol + shoeTrackVol

function calculateAnnulusInCasing(segment, casingOD):
    prevID = segment.InnerDiameter
    capacity = (prevID ** 2 - casingOD ** 2) / 1029.4
    return capacity * segment.Length

function calculateAnnulusInOpenHole(segment, casingOD):
    holeDiameter = segment.InnerDiameter
    baseCapacity = (holeDiameter ** 2 - casingOD ** 2) / 1029.4
    
    // Apply excess factor
    excessFactor = 1.0
    if segment.AnnularExcess: excessFactor = 1.0 + segment.AnnularExcess/100
    capacity = baseCapacity * excessFactor
    
    // Adjust for rathole
    length = segment.Length
    if segment.RatholeLength: length -= segment.RatholeLength
    
    return capacity * length
```

### Quick Reference Formulas

```
Pipe Capacity (bbl/ft) = ID² / 1029.4

Annular Capacity (bbl/ft) = (D_outer² - D_inner²) / 1029.4

Open Hole Effective Capacity = Base_Capacity × (1 + Excess%/100)

Cemented Length = Total_Length - RatholeLength

Volume (bbl) = Capacity (bbl/ft) × Length (ft)
```

### Validation Checks

```
✓ Inner volume > 0
✓ Outer volume > 0
✓ Inner typically 20-50% of total
✓ Outer typically 50-80% of total
✓ Casing OD < Hole Diameter
✓ ShoeTrackLength < Total Casing Length
✓ RatholeLength < Open Hole Section Length
✓ Total volume in reasonable range (1,000-15,000 bbl typical)
```

---

## Summary

**Key Points**:
1. **Inner Volume** = Casing + Shoe Track
2. **Outer Volume** = Annulus in Casing + Annulus in Open Hole (with excess)
3. **Total Volume** = Inner + Outer
4. **Always consider** shoe track (add to volume) and rathole (subtract from length)
5. **Apply excess factor** to open hole sections only

**Critical Formula**:
```
Volume = [(D_outer² - D_inner²) / 1029.4] × Length × (1 + Excess/100)
```

**Implementation Priority**:
1. Use provided ShoeTrackVolume if available
2. Account for RatholeLength in deepest open hole segment
3. Apply AnnularExcess to all open hole sections
4. Validate results against expected ranges
