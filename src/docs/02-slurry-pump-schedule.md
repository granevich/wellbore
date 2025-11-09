# Cement Slurry Design and Pump Scheduling for Control Point 1

## Document Purpose

This document explains cement slurry design principles and pump scheduling calculations for Halliburton VIDA Control Point 1 implementation. It covers placement methods (Top of Fluid, Length, Volume, Bulk) and stage calculations for primary and casing cementing jobs.

## Target Audience

Software developers implementing Control Point 1 features for slurry design and pump schedule generation in VIDA API integration.

---

## 1. Cement Slurry Design Overview

### 1.1 What is Cement Slurry?

**Cement Slurry** is a pumpable mixture of:
- **Portland cement** (dry powder)
- **Mix water** (fresh water, seawater, or brine)
- **Additives** (chemicals to modify properties)

The slurry is pumped down the casing and up the annulus, where it sets and hardens to form a solid cement sheath.

### 1.2 Key Slurry Properties

| Property | Description | Typical Value | Unit |
|----------|-------------|---------------|------|
| **Density** | Weight per unit volume | 15.6 - 16.4 | lb/gal (ppg) |
| **Yield** | Volume of slurry per sack of cement | 1.15 - 1.18 | cu.ft/sack |
| **Water Requirement** | Water needed per sack | 4.3 - 5.2 | gal/sack |
| **Thickening Time** | Time before slurry becomes unpumpable | Job time + 2 hrs | hours |
| **Compressive Strength** | Strength after curing | 500 - 3000 | psi |

### 1.3 Slurry Design Inputs

For Control Point 1, the API must accept:

```json
{
  "slurryDesign": {
    "cementType": "Class H",
    "density": {
      "value": 15.6,
      "unit": "ppg"
    },
    "yield": {
      "value": 1.15,
      "unit": "cuft/sack"
    },
    "waterRequirement": {
      "value": 5.0,
      "unit": "gal/sack"
    },
    "additives": [
      {
        "name": "Retarder",
        "concentration": 0.3,
        "unit": "% BWOC"
      },
      {
        "name": "Fluid Loss Control",
        "concentration": 0.5,
        "unit": "% BWOC"
      }
    ]
  }
}
```

---

## 2. Placement Methods: Calculations and Algorithms

Control Point 1 must support **four placement methods** for calculating cement volumes. Each method has different inputs and calculation workflows.

### 2.1 Method 1: Top of Fluid (TOF)

**Concept**: Specify the target depth where the top of cement should be after placement.

**Input Parameters**:
- Target TOC depth (measured depth)
- Casing shoe depth
- Wellbore geometry (annular capacities)

**Output**:
- Required cement slurry volume
- Number of cement sacks
- Mix water volume

**Algorithm**:

```pseudocode
function calculateCementByTOF(targetTOC, casingShoe, geometry):
    // Step 1: Calculate cement column length
    cementColumnLength = casingShoe - targetTOC
    
    // Step 2: Calculate annular volume section by section
    annularVolume = 0
    for each section in geometry.sections:
        if section.topMD >= targetTOC and section.bottomMD <= casingShoe:
            // Entire section is cemented
            sectionLength = section.bottomMD - section.topMD
            sectionVolume = section.annularCapacity × sectionLength
            
            // Apply excess factor if open hole
            if section.isOpenHole:
                sectionVolume = sectionVolume × (1 + section.excessFactor)
            
            annularVolume += sectionVolume
        else if section.topMD < targetTOC and section.bottomMD > targetTOC:
            // Partial section cemented
            sectionLength = section.bottomMD - targetTOC
            sectionVolume = section.annularCapacity × sectionLength
            
            if section.isOpenHole:
                sectionVolume = sectionVolume × (1 + section.excessFactor)
            
            annularVolume += sectionVolume
    
    // Step 3: Add shoe track volume
    shoeTrackVolume = geometry.casingCapacity × geometry.shoeTrackLength
    
    // Step 4: Calculate total slurry volume
    totalSlurryVolume = annularVolume + shoeTrackVolume
    
    // Step 5: Convert to sacks and water
    slurryYield = slurry.yield  // cu.ft/sack
    totalSlurryVolumeCuFt = totalSlurryVolume × 5.614  // bbl to cu.ft
    
    numberOfSacks = totalSlurryVolumeCuFt / slurryYield
    mixWater = numberOfSacks × slurry.waterRequirement  // gallons
    mixWaterBbl = mixWater / 42
    
    return {
        totalSlurryVolume: totalSlurryVolume,
        numberOfSacks: numberOfSacks,
        mixWater: mixWater,
        mixWaterBbl: mixWaterBbl,
        cementColumnLength: cementColumnLength,
        targetTOC: targetTOC
    }
```

**Example**:

Given:
- Target TOC = 3,215 ft
- Casing shoe = 5,053 ft
- Annular capacity (open hole) = 0.0558 bbl/ft
- Excess factor = 20%
- Shoe track = 99 ft, capacity = 0.0732 bbl/ft
- Yield = 1.15 cu.ft/sack
- Water requirement = 5.0 gal/sack

Calculation:
```
Cement column length = 5,053 - 3,215 = 1,838 ft

Annular volume = 0.0558 × 1,838 × (1 + 0.20) = 122.7 bbl

Shoe track volume = 0.0732 × 99 = 7.2 bbl

Total volume = 122.7 + 7.2 = 129.9 bbl = 729.4 cu.ft

Sacks = 729.4 / 1.15 = 634 sacks

Mix water = 634 × 5.0 = 3,170 gal = 75.5 bbl
```

---

### 2.2 Method 2: Length

**Concept**: Specify the desired length of cement column from the casing shoe upward.

**Input Parameters**:
- Cement column length (feet or meters)
- Wellbore geometry

**Output**:
- Resulting TOC depth
- Required cement volume
- Sacks and water

**Algorithm**:

```pseudocode
function calculateCementByLength(columnLength, casingShoe, geometry):
    // Step 1: Calculate TOC from length
    targetTOC = casingShoe - columnLength
    
    // Step 2: Use TOF algorithm with calculated TOC
    result = calculateCementByTOF(targetTOC, casingShoe, geometry)
    
    return result
```

**Note**: This method is essentially a wrapper around TOF method, converting length to TOC depth first.

---

### 2.3 Method 3: Volume

**Concept**: Directly specify the volume of cement slurry to be pumped.

**Input Parameters**:
- Cement slurry volume (barrels)
- Wellbore geometry

**Output**:
- Resulting cement column length
- Resulting TOC depth
- Sacks and water

**Algorithm**:

```pseudocode
function calculateCementByVolume(slurryVolume, casingShoe, geometry):
    // Step 1: Subtract shoe track volume
    shoeTrackVolume = geometry.casingCapacity × geometry.shoeTrackLength
    annularVolume = slurryVolume - shoeTrackVolume
    
    // Step 2: Calculate cement height section by section (bottom to top)
    remainingVolume = annularVolume
    currentDepth = casingShoe
    
    // Sort sections from bottom to top
    sections = sortSections(geometry.sections, direction="bottom-to-top")
    
    for each section in sections:
        if remainingVolume <= 0:
            break
        
        effectiveCapacity = section.annularCapacity
        if section.isOpenHole:
            effectiveCapacity = effectiveCapacity × (1 + section.excessFactor)
        
        sectionMaxVolume = effectiveCapacity × section.length
        
        if remainingVolume >= sectionMaxVolume:
            // Entire section is filled
            remainingVolume -= sectionMaxVolume
            currentDepth = section.topMD
        else:
            // Partial section is filled
            partialLength = remainingVolume / effectiveCapacity
            currentDepth = section.bottomMD - partialLength
            remainingVolume = 0
    
    // Step 3: Current depth is the TOC
    tocDepth = currentDepth
    cementColumnLength = casingShoe - tocDepth
    
    // Step 4: Convert volume to sacks and water
    slurryYield = slurry.yield
    totalSlurryVolumeCuFt = slurryVolume × 5.614
    
    numberOfSacks = totalSlurryVolumeCuFt / slurryYield
    mixWater = numberOfSacks × slurry.waterRequirement
    
    return {
        totalSlurryVolume: slurryVolume,
        tocDepth: tocDepth,
        cementColumnLength: cementColumnLength,
        numberOfSacks: numberOfSacks,
        mixWater: mixWater
    }
```

---

### 2.4 Method 4: Bulk

**Concept**: Specify the quantity of dry cement (in sacks or mass) to be mixed.

**Input Parameters**:
- Number of cement sacks
- Slurry yield (cu.ft/sack)
- Water requirement (gal/sack)
- Wellbore geometry

**Output**:
- Resulting slurry volume
- Cement column length
- TOC depth

**Algorithm**:

```pseudocode
function calculateCementByBulk(numberOfSacks, slurry, geometry):
    // Step 1: Calculate slurry volume from sacks
    slurryYield = slurry.yield  // cu.ft/sack
    slurryVolumeCuFt = numberOfSacks × slurryYield
    slurryVolumeBbl = slurryVolumeCuFt / 5.614
    
    // Step 2: Calculate mix water
    mixWater = numberOfSacks × slurry.waterRequirement
    
    // Step 3: Use Volume method to calculate placement
    result = calculateCementByVolume(slurryVolumeBbl, geometry.casingShoe, geometry)
    
    // Add mix water to result
    result.mixWater = mixWater
    result.numberOfSacks = numberOfSacks
    
    return result
```

**Example**:

Given:
- Number of sacks = 500
- Yield = 1.15 cu.ft/sack
- Water requirement = 5.0 gal/sack

Calculation:
```
Slurry volume = 500 × 1.15 = 575 cu.ft = 102.4 bbl

Mix water = 500 × 5.0 = 2,500 gal = 59.5 bbl

(Then use Volume method to calculate TOC and height)
```

---

## 3. Pump Schedule Calculation

### 3.1 Overview

A **pump schedule** defines the sequence and volume of fluids pumped during a cementing operation:

1. **Spacer Ahead** - Chemical wash pumped before cement
2. **Cement Slurry** - Main cement volume
3. **Spacer Behind** - Fluid between cement and displacement fluid
4. **Displacement** - Drilling mud or water to push cement into annulus

### 3.2 Stage Definitions

Each **stage** represents a distinct fluid volume with specific properties.

**Stage Structure**:
```json
{
  "stage": {
    "number": 1,
    "fluidType": "spacer",
    "volume": {
      "value": 10.0,
      "unit": "bbl"
    },
    "pumpRate": {
      "value": 4.0,
      "unit": "bbl/min"
    },
    "density": {
      "value": 9.8,
      "unit": "ppg"
    },
    "pumpTime": {
      "value": 2.5,
      "unit": "min"
    }
  }
}
```

### 3.3 Displacement Volume Calculation

**Purpose**: Calculate how much drilling fluid must be pumped to displace cement from surface to float collar.

**Formula**:
```
Displacement Volume = Casing Capacity × Depth to Float Collar
```

**Algorithm**:

```pseudocode
function calculateDisplacementVolume(geometry):
    casingCapacity = geometry.casingID² / 1029.4  // bbl/ft
    depthToFloatCollar = geometry.floatCollarMD
    
    displacementVolume = casingCapacity × depthToFloatCollar
    
    return displacementVolume
```

**Under-Displacement**:

Best practice is to slightly under-displace (1-3 bbl less than calculated) to:
- Avoid over-pressuring the float equipment
- Prevent control fluid from entering annulus
- Allow plug to reach hydrostatic balance

```pseudocode
function calculateActualDisplacement(theoreticalDisplacement):
    underDisplacement = 2.0  // bbl (typical value)
    actualDisplacement = theoreticalDisplacement - underDisplacement
    
    return actualDisplacement
```

### 3.4 Complete Pump Schedule Algorithm

```pseudocode
function generatePumpSchedule(slurryDesign, placementMethod, geometry, pumpRates):
    // Stage 1: Calculate cement volume based on placement method
    cementCalculation = null
    
    if placementMethod.type == "TOF":
        cementCalculation = calculateCementByTOF(
            placementMethod.targetTOC,
            geometry.casingShoe,
            geometry
        )
    else if placementMethod.type == "Length":
        cementCalculation = calculateCementByLength(
            placementMethod.columnLength,
            geometry.casingShoe,
            geometry
        )
    else if placementMethod.type == "Volume":
        cementCalculation = calculateCementByVolume(
            placementMethod.slurryVolume,
            geometry.casingShoe,
            geometry
        )
    else if placementMethod.type == "Bulk":
        cementCalculation = calculateCementByBulk(
            placementMethod.numberOfSacks,
            slurryDesign,
            geometry
        )
    
    // Stage 2: Define spacer volumes
    spacerAhead = 10.0  // bbl (typical)
    spacerBehind = 10.0  // bbl (typical)
    
    // Stage 3: Calculate displacement
    theoreticalDisplacement = calculateDisplacementVolume(geometry)
    underDisplacement = 2.0  // bbl
    actualDisplacement = theoreticalDisplacement - underDisplacement
    
    // Stage 4: Build pump schedule stages
    stages = []
    
    // Stage 1: Spacer Ahead
    stages.append({
        stageNumber: 1,
        fluidType: "spacer_ahead",
        volume: spacerAhead,
        pumpRate: pumpRates.spacer,
        pumpTime: spacerAhead / pumpRates.spacer
    })
    
    // Stage 2: Cement Slurry
    stages.append({
        stageNumber: 2,
        fluidType: "cement_slurry",
        volume: cementCalculation.totalSlurryVolume,
        pumpRate: pumpRates.cement,
        pumpTime: cementCalculation.totalSlurryVolume / pumpRates.cement,
        sacks: cementCalculation.numberOfSacks,
        mixWater: cementCalculation.mixWater
    })
    
    // Stage 3: Spacer Behind
    stages.append({
        stageNumber: 3,
        fluidType: "spacer_behind",
        volume: spacerBehind,
        pumpRate: pumpRates.spacer,
        pumpTime: spacerBehind / pumpRates.spacer
    })
    
    // Stage 4: Displacement
    stages.append({
        stageNumber: 4,
        fluidType: "displacement",
        volume: actualDisplacement,
        pumpRate: pumpRates.displacement,
        pumpTime: actualDisplacement / pumpRates.displacement
    })
    
    // Stage 5: Calculate cumulative volumes and times
    cumulativeVolume = 0
    cumulativeTime = 0
    
    for each stage in stages:
        stage.cumulativeVolume = cumulativeVolume + stage.volume
        stage.cumulativeTime = cumulativeTime + stage.pumpTime
        
        cumulativeVolume = stage.cumulativeVolume
        cumulativeTime = stage.cumulativeTime
    
    // Stage 6: Compile results
    pumpSchedule = {
        totalJobTime: cumulativeTime,
        totalFluidVolume: cumulativeVolume,
        cementVolume: cementCalculation.totalSlurryVolume,
        numberOfSacks: cementCalculation.numberOfSacks,
        mixWater: cementCalculation.mixWater,
        targetTOC: cementCalculation.tocDepth,
        stages: stages
    }
    
    return pumpSchedule
```

---

## 4. API Request/Response Examples

### 4.1 Request: Top of Fluid Method

```json
{
  "jobType": "primary_cementing",
  "casingString": "9-5/8 in production casing",
  "placementMethod": {
    "type": "top_of_fluid",
    "targetTOC": 3215,
    "unit": "ft"
  },
  "wellboreGeometry": {
    "casingShoe": 5053,
    "floatCollar": 4954,
    "shoeTrackLength": 99,
    "casingID": 8.535,
    "casingOD": 9.625,
    "sections": [
      {
        "topMD": 3724,
        "bottomMD": 5053,
        "holeDiameter": 12.25,
        "caliperDiameter": 12.8,
        "excessFactor": 0.20,
        "isOpenHole": true
      }
    ]
  },
  "slurryDesign": {
    "cementType": "Class H",
    "density": 15.6,
    "yield": 1.15,
    "waterRequirement": 5.0
  },
  "pumpRates": {
    "spacer": 5.0,
    "cement": 4.0,
    "displacement": 6.0
  }
}
```

### 4.2 Response: Pump Schedule

```json
{
  "jobSummary": {
    "totalJobTime": 45.3,
    "totalFluidVolume": 489.5,
    "cementVolume": 129.9,
    "numberOfSacks": 634,
    "mixWaterBbl": 75.5,
    "mixWaterGal": 3170,
    "predictedTOC": 3215,
    "cementColumnLength": 1838,
    "displacementVolume": 350.6
  },
  "pumpSchedule": {
    "stages": [
      {
        "stageNumber": 1,
        "fluidType": "spacer_ahead",
        "description": "Chemical wash ahead of cement",
        "volume": 10.0,
        "volumeUnit": "bbl",
        "pumpRate": 5.0,
        "rateUnit": "bbl/min",
        "pumpTime": 2.0,
        "timeUnit": "min",
        "cumulativeVolume": 10.0,
        "cumulativeTime": 2.0
      },
      {
        "stageNumber": 2,
        "fluidType": "cement_slurry",
        "description": "Main cement slurry",
        "volume": 129.9,
        "volumeUnit": "bbl",
        "pumpRate": 4.0,
        "rateUnit": "bbl/min",
        "pumpTime": 32.5,
        "timeUnit": "min",
        "cumulativeVolume": 139.9,
        "cumulativeTime": 34.5,
        "sacks": 634,
        "mixWater": 75.5
      },
      {
        "stageNumber": 3,
        "fluidType": "spacer_behind",
        "description": "Spacer between cement and displacement",
        "volume": 10.0,
        "volumeUnit": "bbl",
        "pumpRate": 5.0,
        "rateUnit": "bbl/min",
        "pumpTime": 2.0,
        "timeUnit": "min",
        "cumulativeVolume": 149.9,
        "cumulativeTime": 36.5
      },
      {
        "stageNumber": 4,
        "fluidType": "displacement",
        "description": "Displace cement to float collar",
        "volume": 348.6,
        "volumeUnit": "bbl",
        "pumpRate": 6.0,
        "rateUnit": "bbl/min",
        "pumpTime": 58.1,
        "timeUnit": "min",
        "cumulativeVolume": 498.5,
        "cumulativeTime": 94.6,
        "note": "Under-displaced by 2.0 bbl"
      }
    ]
  },
  "validation": {
    "status": "valid",
    "warnings": [],
    "recommendations": [
      "Monitor pump pressure during displacement",
      "Expect bump pressure around 138 psi above circulating pressure"
    ]
  }
}
```

---

## 5. Key Formulas Reference

### 5.1 Volume Calculations

| Calculation | Formula | Units |
|-------------|---------|-------|
| Annular Capacity | \( \frac{D_h^2 - D_p^2}{1029.4} \) | bbl/ft |
| Pipe Capacity | \( \frac{D_{ID}^2}{1029.4} \) | bbl/ft |
| Volume | Capacity × Length | bbl |
| Slurry Yield | Sacks × Yield (cu.ft/sack) | cu.ft |
| Conversion | Volume_bbl × 5.614 | cu.ft |

### 5.2 Slurry Calculations

| Parameter | Formula |
|-----------|---------|
| Number of Sacks | \( \frac{\text{Volume}_{cuft}}{\text{Yield}_{cuft/sack}} \) |
| Mix Water (gal) | Sacks × Water Requirement (gal/sack) |
| Mix Water (bbl) | Mix Water (gal) / 42 |
| Slurry Density | Given by design (typically 15.6 ppg) |

### 5.3 Pump Time Calculations

| Calculation | Formula |
|-------------|---------|
| Pump Time | Volume / Pump Rate |
| Cumulative Time | Sum of all stage pump times |

---

## 6. Validation Rules

### 6.1 Input Validation

```pseudocode
function validateInputs(request):
    errors = []
    
    // Geometry validation
    if request.casingOD >= request.holeDiameter:
        errors.append("Casing OD must be less than hole diameter")
    
    if request.floatCollar >= request.casingShoe:
        errors.append("Float collar must be above casing shoe")
    
    if request.shoeTrackLength != (request.casingShoe - request.floatCollar):
        errors.append("Shoe track length inconsistent with depths")
    
    // Placement method validation
    if request.placementMethod.type == "TOF":
        if request.targetTOC >= request.casingShoe:
            errors.append("Target TOC must be above casing shoe")
    
    if request.placementMethod.type == "Volume":
        if request.slurryVolume <= 0:
            errors.append("Slurry volume must be positive")
    
    // Slurry design validation
    if request.slurryDesign.density < 8.0 or request.slurryDesign.density > 22.0:
        errors.append("Slurry density out of realistic range")
    
    if request.slurryDesign.yield <= 0:
        errors.append("Slurry yield must be positive")
    
    return errors
```

### 6.2 Output Validation

```pseudocode
function validateOutput(result):
    warnings = []
    
    // Check for unrealistic values
    if result.numberOfSacks > 10000:
        warnings.append("Very large number of sacks - verify calculation")
    
    if result.totalJobTime > 240:
        warnings.append("Job time exceeds 4 hours - may exceed thickening time")
    
    if result.predictedTOC < 0:
        warnings.append("Negative TOC - check geometry and volumes")
    
    // Check displacement
    theoreticalDisp = calculateDisplacementVolume(geometry)
    if abs(result.displacementVolume - theoreticalDisp) > 5:
        warnings.append("Displacement volume differs significantly from theoretical")
    
    return warnings
```

---

## 7. Error Handling

### 7.1 Common Errors and Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "Insufficient cement volume" | Calculated TOC below target | Increase cement volume or adjust target TOC |
| "Excessive cement volume" | TOC would be above previous casing | Reduce cement volume or adjust geometry |
| "Invalid geometry" | Casing larger than hole | Check input dimensions |
| "Negative displacement" | Float collar depth error | Verify float collar depth |

---

## 8. Summary for Developers

### 8.1 Key Implementation Points

1. **Four placement methods** must be supported: TOF, Length, Volume, Bulk
2. **Multi-section geometry** requires iterating through sections with different capacities
3. **Excess factors** always apply to open hole sections (typically 20-50%)
4. **Shoe track volume** must always be included in cement calculations
5. **Under-displacement** is standard practice (1-3 bbl less than theoretical)
6. **Pump schedule** includes 4 stages: spacer ahead, cement, spacer behind, displacement

### 8.2 Testing Checklist

- [ ] Test each placement method independently
- [ ] Test with single-section and multi-section geometry
- [ ] Verify excess factor is applied correctly to open hole
- [ ] Validate shoe track volume is included
- [ ] Check displacement calculation with under-displacement
- [ ] Test with offshore vs onshore scenarios
- [ ] Validate API request/response formats
- [ ] Test error handling and validation rules

---

## References

- Halliburton VIDA Platform Documentation
- API Specification 10A - Well Cementing Materials
- Drilling Engineering Handbook
- Cement Placement Best Practices

