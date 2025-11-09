# Wellbore Geometry Fundamentals for Software Teams

## Document Purpose

This document provides software developers with essential knowledge about wellbore geometry components and terminology used in Halliburton VIDA Control Point 1 for slurry design and pump scheduling. Understanding these concepts is critical for implementing calculation logic for primary and casing cementing jobs in both offshore and onshore environments.

## Target Audience

Software developers and engineers with no oil & gas background who are building features that integrate with VIDA for cementing operations.

---

## 1. Introduction to Wellbore Geometry

A wellbore is a vertical or deviated hole drilled into the earth to access hydrocarbon reserves. During drilling, the wellbore is progressively lined with steel pipes called **casing** to maintain structural integrity, prevent collapse, and isolate different geological zones. The space between the casing and the formation (or between nested casing strings) must be filled with cement to achieve **zonal isolation**—preventing fluid migration between formations.

Understanding wellbore geometry is essential for:
- Calculating volumes of fluids and cement
- Designing cement slurries with appropriate properties
- Planning pump schedules and displacement operations
- Predicting Top of Cement (TOC) placement

---

## Table of Contents

- [Document Purpose](#document-purpose)
- [Target Audience](#target-audience)
- [1. Introduction to Wellbore Geometry](#1-introduction-to-wellbore-geometry)
- [Terminology quick links](#terminology-quick-links)
- [Visual Overview: Wellbore Schematics](#visual-overview-wellbore-schematics)
- [2. Core Wellbore Geometry Components](#2-core-wellbore-geometry-components)
  - [2.1 Open Hole](#21-open-hole)
  - [2.2 Casing String](#22-casing-string)
  - [2.3 Shoe Track](#23-shoe-track)
  - [2.4 Casing Shoe / Float Shoe](#24-casing-shoe--float-shoe)
  - [2.5 Rathole](#25-rathole)
  - [2.6 Previous Casing](#26-previous-casing)
  - [2.7 Inner Geometry](#27-inner-geometry)
  - [2.8 Outer Geometry](#28-outer-geometry)
- [3. Geometry Relationships and Calculations](#3-geometry-relationships-and-calculations)
  - [3.1 Primary Volume Calculations](#31-primary-volume-calculations)
  - [3.2 Workflow for Complex Geometry](#32-workflow-for-complex-geometry)
- [4. Data Structure for API Implementation](#4-data-structure-for-api-implementation)
  - [4.1 Wellbore Geometry Segments (as exported)](#41-wellbore-geometry-segments-as-exported)
  - [4.2 Calculated Geometry Values](#42-calculated-geometry-values)
- [5. Key Takeaways for Software Implementation](#5-key-takeaways-for-software-implementation)
  - [5.1 Critical Calculations](#51-critical-calculations)
  - [5.2 Common Pitfalls to Avoid](#52-common-pitfalls-to-avoid)
  - [5.3 Validation Checks](#53-validation-checks)
- [6. Glossary](#6-glossary)
- [References](#references)

### Terminology quick links

See explanations in the [Glossary](#6-glossary) and the [Full Terminology](./04-terminology-glossary.md).

- [Annulus](#term-annulus) · [BBL](#term-bbl) · [Capacity](#term-capacity) · [ID](#term-id) · [MD](#term-md) · [OD](#term-od) · [TD](#term-td) · [TOC](#term-toc) · [TVD](#term-tvd) · [Washout](#term-washout)

---

## Visual Overview: Wellbore Schematics

This section provides visual representations of wellbore geometry to help understand how components fit together, where cement is placed, and how volumes are calculated.

### Cross-Section View (Radial)

Shows the nested relationship between formation, cement, casing, and inner flow path:

```
                  CROSS-SECTION VIEW
                  
       ╔═══════════════════════════════╗
       ║ Formation (drilled rock)      ║
       ║  ┌─────────────────────────┐  ║
       ║  │ Cement (in annulus)     │  ║ ◄─ Annular space (cemented)
       ║  │  ╔═══════════════════╗  │  ║
       ║  │  ║ Casing (steel)    ║  │  ║ ◄─ Current casing string
       ║  │  ║  ┌─────────────┐  ║  │  ║
       ║  │  ║  │ Cement/Fluid│  ║  │  ║ ◄─ Inside casing (flow path)
       ║  │  ║  │   (ID)      │  ║  │  ║
       ║  │  ║  └─────────────┘  ║  │  ║
       ║  │  ║                   ║  │  ║
       ║  │  ╚═══════════════════╝  │  ║
       ║  │    ← Casing OD           │  ║
       ║  └─────────────────────────┘  ║
       ║     ← Hole Diameter            ║
       ╚═══════════════════════════════╝

Key measurements:
- Hole Diameter (or Previous Casing ID): Outer boundary
- Casing OD: Outer diameter of current casing
- Casing ID: Inner diameter (flow path for cement during pumping)
- Annular Capacity = (Hole_Diameter² - Casing_OD²) / 1029.4 bbl/ft
```

### Vertical Depth Profile

Shows the complete wellbore from surface to total depth with component transitions:

```mermaid
flowchart TD
    A[SURFACE - 0 ft] 
    A --> B[Previous Casing<br/>9-5/8 in, ID 8.921 in<br/>0 - 2585 ft]
    B --> C[Prev Casing Shoe<br/>2585 ft]
    C --> D[Open Hole Section 1<br/>Diameter: 8.75 in<br/>2585 - 6320 ft<br/>Excess: 10%]
    D --> E[Open Hole Section 2<br/>Diameter: 8.5 in<br/>6320 - 22591 ft<br/>Excess: 10%]
    E --> F[Current Casing Shoe<br/>22591 ft]
    F --> G[Shoe Track<br/>40-90 ft typical<br/>Cemented]
    F --> H{Rathole<br/>Present?}
    H -->|Yes| I[Rathole Length<br/>3-5 ft<br/>Not Cemented]
    H -->|No| J[Total Depth]
    I --> J
    
    style A fill:#d4e9ff,stroke:#0066cc,stroke-width:2px
    style C fill:#ffe6e6,stroke:#cc0000,stroke-width:2px
    style F fill:#ffe6e6,stroke:#cc0000,stroke-width:2px
    style D fill:#fff9e6,stroke:#cc9900,stroke-width:2px
    style E fill:#fff9e6,stroke:#cc9900,stroke-width:2px
    style G fill:#e6ffe6,stroke:#00aa00,stroke-width:2px
    style J fill:#d4e9ff,stroke:#0066cc,stroke-width:2px
```

### Simplified Schematic with Measurements

This diagram shows a complete wellbore cross-section from surface to total depth, with actual measurements from production data (Job H033539, Well BN3i1). Read from top to bottom to follow the cement placement path.

**Legend:**
- `╔═╗ ║ ╚═╝` = Steel casing (installed and cemented)
- `┌─┐ │ └─┘` = Current casing being cemented OR open hole (formation)
- `[text]` = Optional component (may not be present)
- All depths are Measured Depth (MD) in feet
- Annular capacity includes excess factor where specified

```
DEPTH      WELLBORE CONFIGURATION                    DESCRIPTION & CALCULATIONS
(ft MD)    
─────────  ────────────────────────────────────────  ──────────────────────────────
   0 ──┐   ╔═══════════════════════════════╗         SURFACE (wellhead)
          │ ║   Previous Casing             ║         
          │ ║   9-5/8" 47 ppf               ║         Already installed & cemented
          │ ║   ID: 8.921"                  ║         from prior job phase
          │ ║   OD: 9.625"                  ║         
          │ ║                               ║         
          │ ║   ┌─────────────────────┐    ║         CURRENT JOB:
          │ ║   │  Current Casing     │    ║         Installing 5-1/2" casing
          │ ║   │  5-1/2" 23 ppf      │    ║         
          │ ║   │  OD: 5.5"           │    ║         CEMENT ZONE 1:
          │ ║   │  ID: 4.67"          │    ║         Annulus between casings
          │ ║   │  Grade: (varies)    │    ║         
          │ ║   │                     │    ║         Gap width: 
          │ ║   │                     │    ║         (8.921 - 5.5)/2 = 1.71"
          │ ║   │                     │    ║         
          │ ║   │                     │    ║         Annular capacity:
          │ ║   │                     │    ║         (8.921² - 5.5²)/1029.4
          │ ║   │                     │    ║         = 0.0479 bbl/ft
          │ ║   │                     │    ║         
          │ ║   │                     │    ║         Length: 2585 ft
          │ ║   │                     │    ║         Volume: 123.8 bbl
          │ ║   │                     │    ║         
2585 ─────┼─╚═══╪═════════════════════╪════╝         PREVIOUS CASING SHOE
          │     │                     │              (transition point)
          │     │                     │              
          │  ┌──┴─────────────────────┴──┐           CEMENT ZONE 2:
          │  │  Open Hole Section 1      │           Open Hole Section 1
          │  │  Hole Ø: 8.75"            │           
          │  │  (Formation rock wall)    │           Drilled diameter: 8.75"
          │  │                           │           
          │  │     ┌─────────────────┐   │           Gap width:
          │  │     │  Casing         │   │           (8.75 - 5.5)/2 = 1.625"
          │  │     │  OD: 5.5"       │   │           
          │  │     │                 │   │           Base capacity:
          │  │     │                 │   │           (8.75² - 5.5²)/1029.4
          │  │     │                 │   │           = 0.0450 bbl/ft
          │  │     │                 │   │           
          │  │     │                 │   │           WITH 10% excess factor:
          │  │     │                 │   │           0.0450 × 1.10 = 0.0495 bbl/ft
          │  │     │                 │   │           
          │  │     │                 │   │           Length: 3735 ft
          │  │     │                 │   │           (6320 - 2585)
          │  │     │                 │   │           
          │  │     │                 │   │           Volume: 184.9 bbl
6320 ─────┼──┤     │                 │   │           
          │  │     │                 │   │           CEMENT ZONE 3:
          │  │     │                 │   │           Open Hole Section 2
          │  │  Hole Ø: 8.5"         │   │           
          │  │  (Formation rock wall)│   │           Drilled diameter: 8.5"
          │  │                       │   │           (smaller due to bit change)
          │  │     │                 │   │           
          │  │     │                 │   │           Gap width:
          │  │     │                 │   │           (8.5 - 5.5)/2 = 1.5"
          │  │     │                 │   │           
          │  │     │                 │   │           Base capacity:
          │  │     │                 │   │           (8.5² - 5.5²)/1029.4
          │  │     │                 │   │           = 0.0408 bbl/ft
          │  │     │                 │   │           
          │  │     │                 │   │           WITH 10% excess factor:
          │  │     │                 │   │           0.0408 × 1.10 = 0.0449 bbl/ft
          │  │     │                 │   │           
          │  │     │                 │   │           Length: 16271 ft
          │  │     │                 │   │           (22591 - 6320)
          │  │     │                 │   │           
          │  │     │                 │   │           Volume: 730.6 bbl
          │  │     │                 │   │           
22591 ────┼──┴─────┴─────────────────┴───┘           CURRENT CASING SHOE
          │        │                                  (bottom of casing string)
          │        │                                  BottomMeasuredDepth = 22591 ft
          │        │                                  
          │   ┌────▼─────┐                           CEMENT ZONE 4:
          │   │  Shoe    │                           Shoe Track (inside casing)
          │   │  Track   │                           
          │   │          │                           Located INSIDE casing
          │   │ (cement  │                           between shoe and float collar
          │   │  filled) │                           
          │   │          │                           Typical length: 40-90 ft
          │   └──────────┘                           (1-2 joints of casing)
          │        │                                  
          │        │                                  Capacity: ID²/1029.4
          │        │                                  = (4.67²)/1029.4
          │        │                                  = 0.0212 bbl/ft
          │        │                                  
          │        │                                  If length = 60 ft:
          │        │                                  Volume = 1.27 bbl
          │        │                                  
          ↓   [Rathole]                              RATHOLE (optional, if present)
              (optional)                             Extends below casing shoe
                                                     
                                                     Length: 3-5 ft typical
                                                     (or may be 0 ft)
                                                     
                                                     NOT CEMENTED
                                                     Subtract from open hole length
                                                     if present in segment data
─────────  ────────────────────────────────────────  ──────────────────────────────

Volume Calculation Summary (Total Cement Required):
┌────────────────────────────────────────────────────────────────────────────┐
│ Zone  Segment              Formula                         Volume (bbl)    │
├────────────────────────────────────────────────────────────────────────────┤
│  1    Annulus in prev      (ID² - OD²)/1029.4 × Length                     │
│       casing               (8.921² - 5.5²)/1029.4 × 2585  = 123.8          │
│                                                                             │
│  2    Open hole sect 1     Base × Excess × Length                          │
│       (with 10% excess)    (8.75² - 5.5²)/1029.4 × 1.10 × 3735             │
│                            = 0.0495 bbl/ft × 3735          = 184.9          │
│                                                                             │
│  3    Open hole sect 2     Base × Excess × Length                          │
│       (with 10% excess)    (8.5² - 5.5²)/1029.4 × 1.10 × 16271             │
│                            = 0.0449 bbl/ft × 16271         = 730.6          │
│                                                                             │
│  4    Shoe track           ID²/1029.4 × Length                             │
│       (assume 60 ft)       (4.67²)/1029.4 × 60             = 1.3            │
│                                                                             │
│       TOTAL CEMENT REQUIRED (excluding safety margin)      = 1040.6 bbl    │
├────────────────────────────────────────────────────────────────────────────┤
│ Note: Add safety margin (typically 5-10% of total) for operational buffer  │
└────────────────────────────────────────────────────────────────────────────┘

Key Points:
• Excess factor (10%) applied ONLY to open hole sections to account for washouts
• Shoe track is INSIDE the casing, not in the annulus
• Rathole (if present) is NOT cemented and reduces the cemented open hole length
• All calculations use the formula: Capacity (bbl/ft) × Length (ft) = Volume (bbl)
• Use segment data from geometry_data.json for actual job-specific values
```

### Key Observations

- **Nested geometry**: Each casing string sits inside a larger hole or previous casing
- **Annular space**: The gap between casing OD and hole/previous casing ID must be filled with cement
- **Shoe track**: Inside the bottom of the casing, also requires cement
- **Open hole excess**: Account for washouts with 10-50% excess volume
- **Rathole**: Below the casing shoe, NOT cemented, subtracted from cement interval

**Note**: Depths and diameters shown are examples from production data. Always use actual segment records from your export for calculations.

## 2. Core Wellbore Geometry Components

### 2.1 Open Hole

**Definition**: The unlined section of the wellbore below the last casing shoe, drilled directly into the formation rock.

**Visual Location in Wellbore:**
```
          │  
2585 ft ──┼── Previous Casing Shoe
          │  
          │  ┌─────────────────────┐
          │  │   OPEN HOLE         │  ← Formation rock wall
          │  │   Ø: 8.75" or 8.5"  │     (drilled borehole)
          │  │                     │  
          │  │  ┌───────────────┐  │  
          │  │  │  Current      │  │  ← Casing runs through
          │  │  │  Casing       │  │     the open hole
          │  │  │  OD: 5.5"     │  │  
          │  │  │               │  │     Cement fills the
          │  │  │               │  │     annular gap
          │  │  └───────────────┘  │  
          │  │                     │  
22591 ft ─┼──┴─────────────────────┘  ← Current Casing Shoe
          │                             (= bottom of open hole)
          
Where cement goes: Annular space between casing OD and hole wall
```

**Key Characteristics**:
- Diameter varies based on drill bit size (e.g., 12-1/4", 8-1/2")
- Length measured from last casing shoe to Total Depth (TD)
- May have irregular diameter due to washouts or formation characteristics
- Actual diameter determined by caliper logs (often larger than nominal bit size)

**Calculation Parameters**:
- Diameter (inches or mm)
- Length (feet or meters)
- Measured Depth (MD) - along wellbore path
- True Vertical Depth (TVD) - vertical distance

**Volume Formula**:
```
Open Hole Volume (bbl) = π × (Diameter_in)² × Length_ft / (4 × 1029.4)
```

**Developer Notes**:
- Always account for washouts using caliper data or excess factors (20-50%)
- Open hole is where cement must be placed to achieve zonal isolation
- Stores drilling mud before cementing operation begins
- In exported segments: for `OuterGeometry` with `ComponentType = "Open Hole"`, the hole diameter is stored in `InnerDiameter` (inches) and `OuterDiameter` is null.

---

### 2.2 Casing String

**Definition**: Steel tubular pipe installed in the wellbore and cemented in place to provide structural support and prevent wellbore collapse.

**Visual Location in Wellbore:**
```
   0 ft ──┐  ┌─────────────────┐
          │  │  Casing String  │  ← Runs from surface
          │  │  (e.g., 5-1/2") │     to target depth
          │  │  OD: 5.5"       │  
          │  │  ID: 4.67"      │     Steel tubular pipe
          │  │  Grade: P110    │  
          │  │                 │  
          │  │                 │     Provides:
          │  │                 │     - Structural support
          │  │                 │     - Flow path (ID)
          │  │                 │     - Wellbore isolation
          │  │                 │  
          │  │                 │  
          │  │                 │  
22591 ft ─┼──┴─────────────────┴  ← Casing Shoe (bottom)
          │
          
Nested design: Multiple strings, each smaller than the previous
```

**Key Parameters**:
- **Outer Diameter (OD)**: External diameter of pipe (e.g., 9-5/8", 7", 5-1/2")
- **Inner Diameter (ID)**: Internal diameter defining flow path
- **Weight per Foot**: Mass of casing per unit length (e.g., 47 lb/ft)
- **Grade**: Steel strength specification (e.g., L80, P110)
- **Length**: Total length from surface to shoe

**Casing Types by Function**:

1. **Conductor Casing**: Largest diameter (16"-36"), shallowest, prevents washouts near surface
2. **Surface Casing**: Protects freshwater zones and provides well control foundation
3. **Intermediate Casing**: Isolates problem zones (high pressure, loss circulation, unstable formations)
4. **Production Casing**: Final string through which hydrocarbons are produced

**Developer Notes**:
- Multiple casing strings create nested geometry
- Each string requires its own cementing operation
- Diameter decreases with depth (telescoping design)
- Casing ID determines maximum flow rate for cement pumping

---

### 2.3 Shoe Track

**Definition**: The bottommost section of casing string, extending from the float collar to the casing shoe.

**Visual Location in Wellbore:**
```
                    │  ╔═══════╗
                    │  ║       ║  
                    │  ║ Shoe  ║  ← INSIDE the casing
                    │  ║ Track ║     (not in annulus)
                    │  ║       ║  
                    │  ║ Must  ║     Typical: 40-90 ft
                    │  ║ be    ║     (1-2 casing joints)
                    │  ║ cement║  
                    │  ║ filled║     Uses casing ID
                    │  ║       ║     for volume calc
22591 ft ──────── Casing Shoe (bottom boundary)
                    │

Capacity = (Casing_ID² / 1029.4) bbl/ft
Volume = Capacity × Shoe_Track_Length
```

**Typical Length**: 30-90 feet (1-2 joints of casing)

**Purpose**:
- Retains cement to prevent backflow into casing
- Allows pressure testing after float collar is set
- Provides mechanical strength at bottom of string

**Components**:
- Float Collar (upper boundary)
- Casing Shoe (lower boundary)
- Interior volume must be filled with cement

**Volume Calculation**:
```
Shoe Track Volume (bbl) = Casing_Capacity (bbl/ft) × Shoe_Track_Length (ft)
Casing_Capacity = Casing_ID² / 1029.4
```

**Example**:
For 9-5/8" casing (ID = 8.535"), shoe track = 99 ft:
```
Capacity = 8.535² / 1029.4 = 0.0708 bbl/ft
Volume = 0.0708 × 99 = 7.0 bbl
```

**Developer Notes**:
- Shoe track volume is ALWAYS part of total cement volume required
- Must be added to annular volume for total cement calculation
- Critical for displacement volume calculations
- In exported segments (optional): `ShoeTrackLength` (ft) and/or `ShoeTrackVolume` (bbl) may be provided. When `ShoeTrackVolume` is present, prefer it; otherwise compute as `CasingCapacity × ShoeTrackLength`.

---

### 2.4 Casing Shoe / Float Shoe

**Definition**: The bottommost component of the casing string, featuring a rounded, bullet-shaped nose and often containing a check valve.

**Visual Location in Wellbore:**
```
          │  │               │  │
          │  │   Casing      │  │
          │  │               │  │
22591 ft ─┼──┴───────┬───────┴──┘  ← Casing Shoe
          │          ↓               (rounded nose)
          │      ╔═══════╗           with check valve
          │      ║ SHOE  ║        
          │      ╚═══════╝           Features:
          │          │                - Guides casing
                                     - Prevents backflow
                                     - Cement exit point
          
Reference: BottomMeasuredDepth in segment data
```

**Types**:
1. **Float Shoe**: Contains check valve, prevents backflow
2. **Guide Shoe**: No valve, only guides casing (less common)

**Functions**:
- **Guide Casing**: Rounded nose guides casing past ledges and through tight spots
- **Prevent Backflow**: Check valve (if float shoe) prevents drilling fluid/cement from entering casing from annulus
- **Primary Cement Exit**: First point where cement enters the annulus

**Design Features**:
- Tapered, bullet-nosed profile
- Internal check valve (float shoe only)
- Durable, hardened material
- Jets or ports for cement exit

**Developer Notes**:
- Shoe depth = Total Depth (TD) of casing string
- Critical reference point for all depth measurements
- Defines lower boundary of shoe track

---

### 2.5 Rathole

**Definition**: The short section of open hole extending below the casing shoe after the casing has been run to depth.

**Visual Location in Wellbore:**
```
22591 ft ─┼── Casing Shoe (bottom of casing)
          │      
          │  ┌─────────────────┐
          │  │    RATHOLE      │  ← Below the shoe
          │  │                 │     (optional, often 0 ft)
          │  │  NOT CEMENTED   │  
          │  │                 │     Purpose:
          │  │  (Formation)    │     - Casing space-out
          │  │                 │     - Tool clearance
          │  └─────────────────┘     - Cement displacement
          │  
22594 ft ─┼── Total Depth (if rathole = 3 ft)

Note: Subtract from cemented open hole length if present
      Field: RatholeLength in bottom OuterGeometry segment
```

**Typical Length**:
- **ERD (Extended Reach Drilling) wells**: 3-5 feet (1-1.5 m)
- **Conventional wells**: May be longer for specific operational needs
- **Ideal practice**: Minimize length as much as possible

**Purpose**:
1. **Casing Space-Out**: Allows fine adjustment of casing depth for proper hanger engagement
2. **Cement Displacement**: Provides space for efficient cement displacement at bottom
3. **Tool Clearance**: Enables logging tools to reach target zones below casing

**Risks of Excessive Rathole Length**:
- Wellbore instability in uncased section
- Poor hole cleaning - cuttings accumulation
- Cement breakdown or channeling
- Lost circulation zones left exposed

**Volume Calculation**:
```
Rathole Volume (bbl) = π × (Hole_Diameter_in)² × Rathole_Length_ft / (4 × 1029.4)
```

**Developer Notes**:
- Rathole is NOT cemented (it's below the shoe)
- Must account for rathole in total open hole volume calculations
- Subtract rathole volume from cemented interval
- Often ignored if length < 5 ft
- In exported segments (optional): `RatholeLength` (ft) may be provided; if present, subtract this length from the cemented interval in the bottom open-hole section.

---

### 2.6 Previous Casing

**Definition**: Casing string(s) installed and cemented in earlier phases of well construction, forming the outer boundary in nested casing scenarios.

**Visual Location in Wellbore:**
```
   0 ft ──┐
          │  ╔═══════════════════════╗
          │  ║ Previous Casing       ║  ← Already installed
          │  ║ (e.g., 9-5/8")        ║     & cemented from
          │  ║ ID: 8.921"            ║     prior phase
          │  ║ OD: 9.625"            ║  
          │  ║                       ║     Forms outer
          │  ║   ┌─────────────┐    ║     boundary for
          │  ║   │  Current    │    ║     current job's
          │  ║   │  Casing     │    ║     annular cement
          │  ║   │  5-1/2"     │    ║  
          │  ║   └─────────────┘    ║  
          │  ║                       ║  
2585 ft ──┼──╚═══════════════════════╝  ← Previous Casing Shoe
          │                               (defines transition)

Below this: Current casing runs through open hole
```

**Relevance for Current Job**:
- Defines outer diameter for annular volume calculations in upper wellbore sections
- Inner diameter of previous casing forms the "hole" for annular capacity
- Multiple previous casings possible in deep wells

**Example Scenario**:
- Previous: 13-3/8" casing (ID = 12.615")
- Current: 9-5/8" casing (OD = 9.625")
- Annular space between them must be cemented

**Calculation Impact**:
```
Annular Capacity (bbl/ft) = (Previous_Casing_ID² - Current_Casing_OD²) / 1029.4
Annular Capacity = (12.615² - 9.625²) / 1029.4
Annular Capacity = (159.14 - 92.64) / 1029.4 = 0.0646 bbl/ft
```

**Developer Notes**:
- Must track all previous casing strings in wellbore model
- Each section of wellbore may have different annular capacities
- Required for accurate TOC calculations
- Critical for multi-stage cementing operations

---

### 2.7 Inner Geometry

**Definition**: The internal flow path dimensions of the casing string, defining where cement and fluids flow during pumping operations.

**Components**:
1. **Casing Inner Diameter (ID)**: Primary flow path
2. **Float Equipment ID**: May be smaller than casing ID, creates flow restriction
3. **Connections**: Coupling IDs, tool joints
4. **Internal Restrictions**: Valves, landing collars, stage tools

**Importance for Cementing**:
- Determines maximum achievable pump rate
- Affects friction pressure and ECD (Equivalent Circulating Density)
- Controls velocity and turbulence regime
- Influences cement slurry design (rheology requirements)

**Capacity Formula**:
```
Pipe Capacity (bbl/ft) = ID² / 1029.4
```

**Developer Notes**:
- Smallest ID in string determines flow restriction
- Must include in hydraulics calculations
- Critical for pump schedule design
- Affects displacement volume calculations

---

### 2.8 Outer Geometry

**Definition**: The annular space configuration between the casing outer diameter and the wellbore or previous casing, where cement must be placed.

**Visual - Cross-Section View:**
```
       ╔═══════════════════════════════╗
       ║ Outer Boundary                ║  ← Hole diameter OR
       ║ (Hole or Previous Casing ID)  ║     Previous Casing ID
       ║                               ║  
       ║  ┌─────────────────────────┐  ║  
       ║  │   CEMENT ANNULUS        │  ║  ← Where cement goes
       ║  │   (Outer Geometry)      │  ║     THIS is the volume
       ║  │                         │  ║     to calculate
       ║  │  ╔═══════════════════╗  │  ║  
       ║  │  ║ Current Casing    ║  │  ║  ← Casing OD
       ║  │  ║   (OD: 5.5")      ║  │  ║  
       ║  │  ║                   ║  │  ║  
       ║  │  ║  ┌─────────────┐  ║  │  ║  
       ║  │  ║  │ Inside (ID) │  ║  │  ║  ← Inner flow path
       ║  │  ║  └─────────────┘  ║  │  ║     (Inner Geometry)
       ║  │  ║                   ║  │  ║  
       ║  │  ╚═══════════════════╝  │  ║  
       ║  │      ↑ Casing OD         │  ║  
       ║  └─────────────────────────┘  ║  
       ║         ↑ Annular gap          ║  
       ╚═══════════════════════════════╝
            ↑ Outer boundary

Capacity (bbl/ft) = (Outer_Diameter² - Casing_OD²) / 1029.4
```

**Components**:

1. **Annular Gap**:
   - Space between casing OD and hole/previous casing ID
   - Where cement is placed to achieve zonal isolation

2. **Standoff/Centralization**:
   - Centralizers keep casing centered in hole
   - Poor centralization creates eccentric annulus
   - Affects cement displacement efficiency

3. **Eccentricity**:
   - Measure of how off-center casing is positioned
   - 0% = perfectly centered, 100% = touching wall
   - Higher eccentricity reduces displacement efficiency

**Annular Capacity Calculation**:

For **Casing in Open Hole**:
```
Annular Capacity (bbl/ft) = (Hole_Diameter² - Casing_OD²) / 1029.4
```

For **Casing Inside Previous Casing**:
```
Annular Capacity (bbl/ft) = (Previous_Casing_ID² - Current_Casing_OD²) / 1029.4
```

**Example**:
12-1/4" hole with 9-5/8" casing:
```
Capacity = (12.25² - 9.625²) / 1029.4 = (150.06 - 92.64) / 1029.4 = 0.0558 bbl/ft
```

**Developer Notes**:
- Annular capacity is THE most critical calculation for cement volume
- Different sections of wellbore have different capacities
- Must sum capacities across all intervals
- Use `AnnularExcess` when provided on open hole outer segments: `EffectiveCapacity = Capacity × (1 + AnnularExcess/100)`.
- In exported segments, open hole diameter is under `InnerDiameter` and `OuterDiameter` is null.

---

## 3. Geometry Relationships and Calculations

### 3.1 Primary Volume Calculations

**Total Cement Volume Required**:
```
Total_Cement_Volume = Annular_Volume + Shoe_Track_Volume + Safety_Margin

Where:
  Annular_Volume = Sum of (Annular_Capacity_i × Length_i) for all sections
  Shoe_Track_Volume = Casing_Capacity × Shoe_Track_Length
  Safety_Margin = Excess_Factor × (Annular_Volume + Shoe_Track_Volume)
```

**Displacement Volume**:
```
// intentionally omitted: float collar depth is not part of the geometry export
```

### 3.2 Workflow for Complex Geometry

For wellbores with multiple diameter sections:

**Step 1**: Divide wellbore into sections by diameter changes
```
Sections:
  - Section A: Surface to Previous Casing Shoe
  - Section B: Previous Casing Shoe to Current Casing Shoe
```

**Step 2**: Calculate capacity for each section
```
Capacity_A = (Previous_Casing_ID² - Current_Casing_OD²) / 1029.4
Capacity_B = (Open_Hole_Diameter² - Current_Casing_OD²) / 1029.4
```

**Step 3**: Calculate volume for each section
```
Volume_A = Capacity_A × Length_A
Volume_B = Capacity_B × (Length_B - RatholeLength) × (1 + Excess_Factor)  // Note: Subtract RatholeLength from Length_B if present
```

**Step 4**: Sum total
```
Total_Annular_Volume = Volume_A + Volume_B
```

---

## 4. Data Structure for API Implementation

### 4.1 Wellbore Geometry Segments (as exported)

The exported geometry is an array of segment records. Each record describes an interval and includes explicit unit fields.

- Grouping: `JobCode`, `WellNumber`
- `GeometryType`: `InnerGeometry` | `OuterGeometry`
- `ComponentType`: `Drill Pipe` | `Casing` | `Open Hole`
- Depths: `TopMeasuredDepth`, `BottomMeasuredDepth`, `Length` with `...Unit` (ft)
- Diameters: `InnerDiameter`, `OuterDiameter` with `...Unit` (in)
- Open hole (outer): hole diameter is in `InnerDiameter`, `OuterDiameter` is null
- Excess: `AnnularExcess` with `AnnularExcessUnit: "%"` on open hole outer segments (may be 0 or null)
- Optional: `Weight` (ppf), `Grade`, joint length, friction, and mechanical/thermal properties on inner segments
- Optional extras (if provided): `RatholeLength` (ft), `ShoeTrackLength` (ft), and `ShoeTrackVolume` (bbl). If unit fields (`...Unit`) are absent for these, assume ft for length and bbl for volume. These may appear null on segments where they do not apply.
- Field placement rules:
  - `ShoeTrackLength` and `ShoeTrackVolume` belong on the inner `Casing` segment for the string being cemented.
  - `RatholeLength` belongs only on the deepest `OuterGeometry` `Open Hole` segment for the job.
  - On all other segments, these fields should be null or absent.

```json
[
  {
    "JobCode": "H048227",
    "WellNumber": "2",
    "GeometryType": "InnerGeometry",
    "ComponentType": "Casing",
    "TopMeasuredDepth": 0.0,
    "TopMeasuredDepthUnit": "ft",
    "BottomMeasuredDepth": 22591.0,
    "BottomMeasuredDepthUnit": "ft",
    "Length": 22591.0,
    "LengthUnit": "ft",
    "InnerDiameter": 4.669992,
    "InnerDiameterUnit": "in",
    "OuterDiameter": 5.5,
    "OuterDiameterUnit": "in",
    "Weight": 23.0,
    "WeightUnit": "ppf",
    "Grade": "P110"
  },
  {
    "GeometryType": "OuterGeometry",
    "ComponentType": "Casing",
    "TopMeasuredDepth": 0.0,
    "TopMeasuredDepthUnit": "ft",
    "BottomMeasuredDepth": 2585.0,
    "BottomMeasuredDepthUnit": "ft",
    "Length": 2585.0,
    "LengthUnit": "ft",
    "InnerDiameter": 8.9209992,
    "InnerDiameterUnit": "in",
    "OuterDiameter": 9.625,
    "OuterDiameterUnit": "in"
  },
  {
    "GeometryType": "OuterGeometry",
    "ComponentType": "Open Hole",
    "TopMeasuredDepth": 2585.0,
    "TopMeasuredDepthUnit": "ft",
    "BottomMeasuredDepth": 6320.0,
    "BottomMeasuredDepthUnit": "ft",
    "Length": 3735.0,
    "LengthUnit": "ft",
    "InnerDiameter": 8.75,
    "InnerDiameterUnit": "in",
    "OuterDiameter": null,
    "OuterDiameterUnit": null,
    "AnnularExcess": 10.0,
    "AnnularExcessUnit": "%"
  },
  {
    "GeometryType": "OuterGeometry",
    "ComponentType": "Open Hole",
    "TopMeasuredDepth": 6320.0,
    "TopMeasuredDepthUnit": "ft",
    "BottomMeasuredDepth": 22591.0,
    "BottomMeasuredDepthUnit": "ft",
    "Length": 16271.0,
    "LengthUnit": "ft",
    "InnerDiameter": 8.5,
    "InnerDiameterUnit": "in",
    "OuterDiameter": null,
    "OuterDiameterUnit": null,
    "AnnularExcess": 10.0,
    "AnnularExcessUnit": "%"
  }
]
```

Note: Some exports include `RatholeLength`, `ShoeTrackLength`, and/or `ShoeTrackVolume` as optional fields on segment records. If these fields are absent, obtain them from job design data.

### 4.2 Calculated Geometry Values

Formulas (by segment):
```
PipeCapacity (bbl/ft) = ID_in² / 1029.4
AnnulusCapacity_prevCasing (bbl/ft) = (PrevCasing_ID_in² - Casing_OD_in²) / 1029.4
AnnulusCapacity_openHole (bbl/ft)   = (Hole_Diameter_in² - Casing_OD_in²) / 1029.4
EffectiveCapacity = Capacity × (1 + AnnularExcess/100)   // when AnnularExcess is provided
```

Example derived from the segments above:
```json
{
  "derivedExamples": {
    "pipeCapacity_ID4.669992": 0.0212,
    "annulusInsidePrevCasing_ID8.921_OD5.5": 0.0479,
    "openHole_8.75_vs_OD5.5": { "capacity": 0.0450, "annularExcess": 10, "effectiveCapacity": 0.0495 },
    "openHole_8.5_vs_OD5.5":  { "capacity": 0.0408, "annularExcess": 10, "effectiveCapacity": 0.0449 }
  }
}
```

Note: If `ShoeTrackVolume` is provided, use it directly. Otherwise compute: `ShoeTrackVolume = CasingCapacity × ShoeTrackLength`.

---

## 5. Key Takeaways for Software Implementation

### 5.1 Critical Calculations
1. **Annular Capacity**: Core formula used everywhere - (D_outer² - D_inner²) / 1029.4
2. **Volume = Capacity × Length**: Applied to every section
3. **Annular Excess (%)**: Use `AnnularExcess` from segments when present. `EffectiveCapacity = Capacity × (1 + AnnularExcess/100)`
4. **Shoe Track**: Must be included in total cement volume


### 5.2 Common Pitfalls to Avoid
- Forgetting shoe track volume in total cement calculation
- Not applying excess factor to open hole sections
- Using nominal hole size instead of caliper data
- Ignoring multiple geometry sections in complex wells
- Incorrect unit conversions (inches vs feet vs mm vs meters)

### 5.3 Validation Checks
```pseudocode
function validateGeometrySegments(segments, optionalFloatData):
    // Per-segment sanity
    for s in segments:
        assert s.TopMeasuredDepth < s.BottomMeasuredDepth
        if s.GeometryType == "OuterGeometry" and s.ComponentType == "Open Hole":
            assert s.OuterDiameter == null
            assert s.InnerDiameter > 0   // hole diameter stored in InnerDiameter
        if s.GeometryType == "OuterGeometry" and s.ComponentType == "Casing":
            assert s.InnerDiameter > 0 and s.OuterDiameter > 0

    // Fit checks across overlapping inner/outer intervals
    for each overlap(inner, outer):
        holeOrOuterID = outer.InnerDiameter  // previous casing ID or hole diameter
        assert inner.OuterDiameter < holeOrOuterID

    // Optional segment-level fields
    for inner in segments where inner.GeometryType == "InnerGeometry" and inner.ComponentType == "Casing":
        if inner.ShoeTrackLength is present:
            assert inner.ShoeTrackLength >= 0
            casingCapacity = inner.InnerDiameter^2 / 1029.4
            if inner.ShoeTrackVolume is present:
                assert approxEqual(inner.ShoeTrackVolume, casingCapacity * inner.ShoeTrackLength)

    for bottomOH in segments where bottomOH.GeometryType == "OuterGeometry" and bottomOH.ComponentType == "Open Hole":
        if bottomOH.RatholeLength is present:
            assert bottomOH.RatholeLength >= 0

    // Float collar is intentionally excluded from this geometry export and validations
```

---

## 6. Glossary

| Term | Definition |
|------|------------|
| **<a id="term-annulus"></a>Annulus** | Space between two concentric pipes or between pipe and hole |
| **<a id="term-bbl"></a>BBL** | Barrel (42 US gallons) - standard volume unit in oilfield |
| **<a id="term-capacity"></a>Capacity** | Volume per unit length (bbl/ft or m³/m) |
| **<a id="term-id"></a>ID** | Inner Diameter |
| **<a id="term-md"></a>MD** | Measured Depth - distance along wellbore path |
| **<a id="term-od"></a>OD** | Outer Diameter |
| **<a id="term-td"></a>TD** | Total Depth - deepest point of wellbore |
| **<a id="term-toc"></a>TOC** | Top of Cement - highest point where cement is placed |
| **<a id="term-tvd"></a>TVD** | True Vertical Depth - vertical distance from surface |
| **<a id="term-washout"></a>Washout** | Enlarged borehole section due to formation erosion |

---

## References

- Halliburton Cementing Tables (Red Book)
- API Specification 10A - Specification for Cements and Materials for Well Cementing
- Schlumberger Cementing Fundamentals
- Well Construction Practices (Offshore & Onshore)

