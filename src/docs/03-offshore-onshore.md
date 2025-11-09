# Primary vs Casing Cementing: Offshore and Onshore Operations

## Document Purpose

This document explains the differences between primary cementing and casing cementing jobs, with specific considerations for offshore and onshore operations for Halliburton VIDA Control Point 1 implementation.

## Target Audience

Software developers implementing cementing workflows for different well types and environments in VIDA API.

---

## 1. Primary Cementing Overview

### 1.1 Definition

**Primary Cementing** is the initial cement placement operation performed immediately after running casing to its target depth. The objective is to place cement in the annulus between the casing and the wellbore (formation or previous casing) to achieve:

- **Zonal isolation** - Prevent fluid migration between formations
- **Casing support** - Provide mechanical support and prevent buckling
- **Corrosion protection** - Isolate steel from corrosive formation fluids
- **Wellbore integrity** - Seal the wellbore for life of well

### 1.2 Primary Cementing Process

1. **Pre-Job**: Casing run to total depth with float equipment installed
2. **Conditioning**: Circulate drilling mud to clean wellbore
3. **Pumping Sequence**:
   - Spacer/chemical wash ahead of cement
   - Launch bottom plug
   - Pump cement slurry
   - Launch top plug
   - Displace with drilling fluid
4. **Completion**: Top plug lands (bump), cement sets
5. **Evaluation**: Wait on cement (WOC), then test and evaluate

### 1.3 Common Casing Strings Cemented

| Casing Type | Typical Depth | Primary Purpose |
|-------------|---------------|-----------------|
| Conductor | 50-200 ft | Prevent surface washouts |
| Surface | 1,000-3,000 ft | Protect freshwater, well control |
| Intermediate | 5,000-12,000 ft | Isolate problem zones, well control |
| Production | 10,000-20,000 ft | Isolate production zones |
| Liner | Various | Extend casing to new depth |

---

## 2. Casing Job Types

### 2.1 Conductor Casing

**Purpose**: First and largest casing string, protects shallow unconsolidated formations

**Characteristics**:
- Diameter: 16" to 36"
- Depth: 50 to 200 feet (shallow)
- Often jetted or driven instead of cemented
- When cemented, uses high volume of cement

**Cementing Considerations**:
- Simple geometry (large annulus)
- Low temperature, low pressure
- May use seawater as mix water (offshore)
- Cement to surface typically required

### 2.2 Surface Casing

**Purpose**: Protect freshwater aquifers, provide foundation for BOP and well control

**Characteristics**:
- Diameter: 13-3/8" to 20"
- Depth: 1,000 to 3,000 feet
- Always cemented to surface (regulatory requirement)
- Critical for well control during subsequent drilling

**Cementing Considerations**:
- Must achieve 100% TOC to surface
- Pressure test after cementing
- May require multi-stage cementing if weak zones present
- Higher cement volumes (1,000-3,000 sacks typical)

### 2.3 Intermediate Casing

**Purpose**: Isolate troublesome formations (high pressure, lost circulation, unstable shales)

**Characteristics**:
- Diameter: 9-5/8" to 13-3/8"
- Depth: 5,000 to 12,000 feet
- May or may not cement to surface
- Multiple intermediate strings possible in deep wells

**Cementing Considerations**:
- Target TOC defined by isolation requirements
- May encounter high temperatures (150-300°F)
- Lost circulation zones may limit cement height
- Typically 500-2,000 sacks

### 2.4 Production Casing

**Purpose**: Final casing string, isolates production zones, withstands production loads

**Characteristics**:
- Diameter: 5-1/2" to 9-5/8"
- Depth: 10,000 to 20,000+ feet
- Smallest diameter in well
- Critical for well economics

**Cementing Considerations**:
- High temperature, high pressure (HPHT)
- Small annular clearances
- May require specialized cement systems
- TOC above all production zones
- Typically 300-1,500 sacks

---

## 3. Offshore vs Onshore Cementing

### 3.1 Offshore Cementing Characteristics

**Definition**: Cementing operations on wells drilled from offshore platforms, jack-ups, or drillships in marine environments.

**Key Differences**:

1. **Temperature Considerations**:
   - Cold seawater at mudline (34-50°F)
   - Significant thermal gradient in riser
   - Cement slurry must remain pumpable in cold temperatures
   - Requires extended thickening times at low temperatures

2. **Pressure Environment**:
   - Hydrostatic pressure from water column (0.45 psi/ft of seawater)
   - Subsea BOP complicates well control
   - Narrow pressure margins (pore pressure vs fracture pressure)

3. **Equipment and Logistics**:
   - Subsea wellhead and BOP
   - Marine riser connects platform to seabed
   - Limited space on platform for cement storage
   - Bulk cement delivered by supply vessels
   - Seawater often used as mix water

4. **Operational Challenges**:
   - Vessel motion in rough seas
   - Long pump times due to water depth
   - Difficult access for remediation
   - Higher cost of operations ($500k - $2M+ per day)

**Offshore-Specific Cementing Considerations**:

```json
{
  "offshoreParameters": {
    "waterDepth": {
      "value": 5000,
      "unit": "ft"
    },
    "seabedTemperature": {
      "value": 38,
      "unit": "F"
    },
    "surfaceTemperature": {
      "value": 70,
      "unit": "F"
    },
    "bottomHoleTemperature": {
      "value": 250,
      "unit": "F"
    },
    "mixWaterType": "seawater",
    "riserVolume": {
      "value": 450,
      "unit": "bbl"
    },
    "subseaBOP": true,
    "platformType": "drillship"
  }
}
```

**Algorithm Adjustments for Offshore**:

```pseudocode
function adjustForOffshore(cementJob):
    if cementJob.environment == "offshore":
        // Add riser volume to displacement
        riserVolume = calculateRiserVolume(waterDepth, riserID)
        cementJob.displacementVolume += riserVolume
        
        // Adjust thickening time for cold seabed temperature
        cementJob.slurry.thickeningTime = calculateThickeningTime(
            seabedTemp,
            bottomHoleTemp,
            pumpTime
        )
        
        // Account for seawater mix water salinity
        if cementJob.mixWaterType == "seawater":
            cementJob.slurry.waterRequirement *= 1.05  // Slight increase
            cementJob.slurry.density += 0.1  // Seawater denser than freshwater
        
        // Add extra safety time for vessel motion
        cementJob.safetyTime += 1.0  // hours
    
    return cementJob
```

### 3.2 Onshore Cementing Characteristics

**Definition**: Cementing operations on wells drilled on land (continental locations).

**Key Differences**:

1. **Temperature Considerations**:
   - Surface temperature varies with climate (-20°F to 120°F)
   - More predictable thermal gradient
   - No cold seawater effect
   - Desert locations may have high surface temperatures

2. **Pressure Environment**:
   - No water column hydrostatic
   - Direct access to wellhead for pressure control
   - Often wider pressure margins
   - Simpler well control

3. **Equipment and Logistics**:
   - Surface BOP and wellhead
   - Easy access to location (usually)
   - Bulk cement storage silos on location
   - Freshwater or brine for mix water
   - Lower mobilization costs

4. **Operational Challenges**:
   - Extreme weather (heat, cold, storms)
   - Remote locations (desert, mountains, arctic)
   - Water supply may be limited
   - Environmental restrictions (freshwater protection)
   - Lower day rates ($50k - $200k per day)

**Onshore-Specific Cementing Considerations**:

```json
{
  "onshoreParameters": {
    "location": "west_texas",
    "surfaceTemperature": {
      "value": 95,
      "unit": "F"
    },
    "bottomHoleTemperature": {
      "value": 220,
      "unit": "F"
    },
    "mixWaterType": "freshwater",
    "waterAvailability": "limited",
    "environmentalRestrictions": {
      "freshwaterProtection": true,
      "disposalRegulations": true
    },
    "roadAccess": "good"
  }
}
```

### 3.3 Comparison Table

| Aspect | Offshore | Onshore |
|--------|----------|---------|
| **Water Depth** | 1,000-10,000 ft | 0 ft |
| **Seabed Temp** | 34-50°F | N/A |
| **Mix Water** | Seawater common | Freshwater/brine |
| **BOP Location** | Subsea | Surface |
| **Riser** | Yes | No |
| **Day Rate** | $500k-$2M+ | $50k-$200k |
| **Cement Storage** | Limited (vessels) | Large silos |
| **Access** | Marine vessel | Road/helicopter |
| **Remediation** | Very difficult/costly | Easier access |
| **Regulatory** | Stringent (MMS, BSEE) | State regulations |

---

## 4. Calculation Examples

### 4.1 Offshore Example: Deepwater Production Casing

**Well Data**:
- Water depth: 5,000 ft
- Wellhead depth: 5,000 ft (at seabed)
- Production casing: 9-5/8", 47 lb/ft
- Casing shoe depth: 18,500 ft MD (13,500 ft below mudline)
- Float collar: 18,400 ft MD
- Open hole: 12-1/4" (caliper: 12.8")
- Target TOC: 15,000 ft MD (above producing formation)

**Step 1: Calculate Annular Volume**
```
Cement column length = 18,500 - 15,000 = 3,500 ft

Annular capacity = (12.8² - 9.625²) / 1029.4
                 = (163.84 - 92.64) / 1029.4
                 = 0.0692 bbl/ft

With 20% excess:
Effective capacity = 0.0692 × 1.20 = 0.0830 bbl/ft

Annular volume = 0.0830 × 3,500 = 290.5 bbl
```

**Step 2: Add Shoe Track**
```
Shoe track = 18,500 - 18,400 = 100 ft
Casing capacity = 8.535² / 1029.4 = 0.0708 bbl/ft
Shoe track volume = 0.0708 × 100 = 7.1 bbl

Total cement = 290.5 + 7.1 = 297.6 bbl
```

**Step 3: Calculate Sacks and Water**
```
Cement volume = 297.6 × 5.614 = 1,671 cu.ft
Yield = 1.15 cu.ft/sack

Sacks = 1,671 / 1.15 = 1,453 sacks

Mix water = 1,453 × 5.0 = 7,265 gal = 173 bbl
```

**Step 4: Calculate Displacement (including riser)**
```
Riser ID = 20"
Riser capacity = 20² / 1029.4 = 0.388 bbl/ft
Riser volume = 0.388 × 5,000 = 1,940 bbl

Casing volume = 0.0708 × 18,400 = 1,303 bbl

Total displacement = 1,940 + 1,303 = 3,243 bbl
Under-displacement = 3 bbl
Actual displacement = 3,240 bbl
```

**Step 5: Calculate Job Time**
```
Spacer ahead: 15 bbl @ 5 bbl/min = 3 min
Cement: 297.6 bbl @ 4 bbl/min = 74.4 min
Spacer behind: 15 bbl @ 5 bbl/min = 3 min
Displacement: 3,240 bbl @ 6 bbl/min = 540 min

Total job time = 620.4 min = 10.3 hours
```

**Offshore Considerations**:
- Very long job time due to large displacement volume
- Must account for cold seabed temperature in slurry design
- Seawater mix water adds complexity
- High-stakes operation (remediation very expensive)

### 4.2 Onshore Example: Intermediate Casing

**Well Data**:
- Land location (West Texas)
- Intermediate casing: 9-5/8", 47 lb/ft
- Casing shoe depth: 8,500 ft MD
- Float collar: 8,410 ft MD
- Open hole: 12-1/4" (caliper: 13.0")
- Previous casing: 13-3/8" (ID = 12.615") shoe at 3,500 ft
- Target TOC: 3,200 ft (200 ft inside previous casing)

**Step 1: Calculate Annular Volume (Two Sections)**

Section A (inside previous casing): 3,200 ft to 3,500 ft
```
Length = 3,500 - 3,200 = 300 ft
Capacity = (12.615² - 9.625²) / 1029.4 = 0.0646 bbl/ft
Volume A = 0.0646 × 300 = 19.4 bbl
```

Section B (open hole): 3,500 ft to 8,500 ft
```
Length = 8,500 - 3,500 = 5,000 ft
Capacity = (13.0² - 9.625²) / 1029.4 = 0.0740 bbl/ft

With 25% excess (larger washouts):
Effective capacity = 0.0740 × 1.25 = 0.0925 bbl/ft

Volume B = 0.0925 × 5,000 = 462.5 bbl
```

Total annular volume = 19.4 + 462.5 = 481.9 bbl

**Step 2: Add Shoe Track**
```
Shoe track = 8,500 - 8,410 = 90 ft
Shoe track volume = 0.0708 × 90 = 6.4 bbl

Total cement = 481.9 + 6.4 = 488.3 bbl
```

**Step 3: Calculate Sacks and Water**
```
Cement volume = 488.3 × 5.614 = 2,742 cu.ft
Sacks = 2,742 / 1.15 = 2,384 sacks
Mix water = 2,384 × 5.0 = 11,920 gal = 284 bbl
```

**Step 4: Calculate Displacement**
```
Displacement = 0.0708 × 8,410 = 595.4 bbl
Actual = 595.4 - 2 = 593.4 bbl
```

**Step 5: Calculate Job Time**
```
Spacer ahead: 10 bbl @ 5 bbl/min = 2 min
Cement: 488.3 bbl @ 5 bbl/min = 97.7 min
Spacer behind: 10 bbl @ 5 bbl/min = 2 min
Displacement: 593.4 bbl @ 8 bbl/min = 74.2 min

Total job time = 175.9 min = 2.9 hours
```

**Onshore Considerations**:
- Shorter job time (no riser)
- Freshwater mix water (simpler)
- Multiple annular sections require careful calculation
- Road accessible for additional resources if needed

---

## 5. API Data Model Extensions

### 5.1 Environment-Specific Parameters

```json
{
  "wellEnvironment": {
    "type": "offshore | onshore",
    "offshore": {
      "waterDepth": 5000,
      "riserID": 20.0,
      "seabedTemperature": 38,
      "mixWaterType": "seawater",
      "platformType": "drillship | jack-up | semi-sub | fixed",
      "bopType": "subsea"
    },
    "onshore": {
      "location": "west_texas",
      "climate": "desert | temperate | arctic | tropical",
      "mixWaterType": "freshwater | brine",
      "waterAvailability": "abundant | limited",
      "roadAccess": "good | limited | none"
    }
  }
}
```

### 5.2 Job Type Parameters

```json
{
  "jobType": {
    "cementing": "primary",
    "casingType": "conductor | surface | intermediate | production | liner",
    "casingSize": "9-5/8",
    "casingWeight": 47.0,
    "casingGrade": "L-80",
    "targetTOC": 3200,
    "isolationObjective": "zonal_isolation | well_control | production_support",
    "regulatory": {
      "cementToSurface": true,
      "pressureTestRequired": true,
      "evaluationRequired": true
    }
  }
}
```

---

## 6. Workflow Pseudocode

### 6.1 Environment-Aware Cement Job Planning

```pseudocode
function planCementJob(wellData, jobType, environment):
    // Initialize job parameters
    cementJob = {
        wellData: wellData,
        jobType: jobType,
        environment: environment
    }
    
    // Calculate base cement volume using placement method
    cementVolume = calculateCementVolume(
        wellData.placementMethod,
        wellData.geometry
    )
    
    // Calculate base displacement
    displacement = calculateDisplacementVolume(wellData.geometry)
    
    // Adjust for offshore
    if environment.type == "offshore":
        // Add riser volume
        riserCapacity = environment.riserID² / 1029.4
        riserVolume = riserCapacity × environment.waterDepth
        displacement += riserVolume
        
        // Adjust slurry for cold seabed
        adjustSlurryForColdSeabed(cementJob.slurry, environment.seabedTemp)
        
        // Use seawater mix water if specified
        if environment.mixWaterType == "seawater":
            adjustForSeawaterMix(cementJob.slurry)
        
        // Add extra safety factor
        cementJob.safetyFactor = 1.5  // hours extra
    
    // Adjust for onshore
    else if environment.type == "onshore":
        // Standard calculations
        // May need to adjust for extreme temperatures
        if environment.climate == "arctic":
            adjustSlurryForFreezingRisk(cementJob.slurry)
        else if environment.climate == "desert":
            adjustSlurryForHighHeat(cementJob.slurry)
        
        // Check water availability
        if environment.waterAvailability == "limited":
            cementJob.warnings.push("Ensure sufficient mix water on location")
    
    // Adjust for casing type
    if jobType.casingType == "surface":
        // Must cement to surface
        if cementVolume.targetTOC > 0:
            cementJob.errors.push("Surface casing must be cemented to surface")
        
        // Pressure test required
        cementJob.operations.push({
            step: "pressure_test",
            description: "Test casing to rated pressure",
            timing: "after_WOC"
        })
    
    // Generate pump schedule
    pumpSchedule = generatePumpSchedule(
        cementJob.slurry,
        cementVolume,
        displacement,
        wellData.pumpRates
    )
    
    // Compile final job plan
    jobPlan = {
        environment: environment,
        jobType: jobType,
        cementVolume: cementVolume,
        displacement: displacement,
        pumpSchedule: pumpSchedule,
        totalJobTime: pumpSchedule.totalTime,
        warnings: cementJob.warnings,
        errors: cementJob.errors,
        operations: cementJob.operations
    }
    
    return jobPlan
```

---

## 7. Summary for Developers

### 7.1 Key Differences to Implement

**Offshore**:
- Add riser volume to displacement calculations
- Account for seawater mix water (density, salinity effects)
- Longer job times require extended thickening times
- Cold seabed temperature affects cement chemistry
- Higher safety margins due to expensive remediation

**Onshore**:
- No riser volume
- Freshwater or brine mix water
- Shorter job times
- Climate-dependent slurry adjustments
- Direct wellhead access

**Casing Types**:
- Conductor: Large volumes, shallow, simple geometry
- Surface: Cement to surface mandatory, pressure test required
- Intermediate: Variable TOC, may encounter challenges
- Production: HPHT, small clearances, critical for economics

### 7.2 Testing Scenarios

- [ ] Offshore deepwater production casing
- [ ] Offshore surface casing with seawater mix
- [ ] Onshore intermediate casing with multi-section geometry
- [ ] Onshore surface casing (cement to surface)
- [ ] Arctic onshore (cold temperature challenges)
- [ ] Desert onshore (high temperature, limited water)

---

## References

- Offshore Technology Conference (OTC) Papers
- Society of Petroleum Engineers (SPE) Cementing Guidelines
- Bureau of Safety and Environmental Enforcement (BSEE) Regulations
- Halliburton Cementing Best Practices
- API RP 65 - Deepwater Well Construction

