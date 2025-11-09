# Oil & Gas Cementing Terminology Glossary

## Document Purpose

Comprehensive glossary of oil & gas cementing terminology for software developers building Halliburton VIDA Control Point 1 features. This document provides developer-focused definitions with calculation relevance noted.

---

## A

**Additives**
Chemical compounds mixed with cement and water to modify slurry properties (density, thickening time, fluid loss, strength). Common types: accelerators, retarders, dispersants, fluid loss control agents, weighting agents, extenders.
- *API Usage*: Array of additive objects with name, concentration (% BWOC), function

**Annular Capacity**
Volume per unit length of the annular space between two concentric cylinders (casing/hole or casing/casing).
- *Formula*: (D_outer² - D_inner²) / 1029.4 (bbl/ft in imperial units)
- *API Usage*: Key calculated parameter for all volume determinations

**Annular Velocity**
Speed at which fluid travels up the annulus during pumping.
- *Formula*: Pump Rate / Annular Capacity (ft/min)
- *Importance*: Affects mud removal efficiency, typically 60-120 ft/min target

**Annulus**
Space between two concentric pipes or between pipe and borehole wall where cement is placed.
- *Types*: Casing-hole annulus, casing-casing annulus
- *API Usage*: Primary location for cement placement

**API (American Petroleum Institute)**
Standards organization that publishes specifications for oilfield equipment and materials.
- *Key Standards*: API Spec 10A (cement), API RP 65 (deepwater cementing)

---

## B

**Balanced Plug**
Method of placing cement plugs where volumes are calculated to achieve hydrostatic balance between pipe interior and annulus.
- *Calculation*: Requires matching fluid heights inside and outside work string

**Barrel (bbl)**
Standard volume unit in oilfield operations; 1 barrel = 42 US gallons = 5.614 cubic feet.
- *API Usage*: Standard volume unit for all calculations

**Bentonite**
Clay mineral used as cement additive to reduce density and improve slurry stability.
- *Effect*: Lowers slurry density to ~14.5 ppg, increases yield

**BHA (Bottom Hole Assembly)**
Assembly of drill collars, stabilizers, and downhole tools at bottom of drill string.
- *Cementing Context*: Must be removed before running casing

**BOP (Blowout Preventer)**
Safety device to control well pressure and prevent uncontrolled flow.
- *Types*: Surface BOP (onshore), subsea BOP (offshore)
- *Cementing Impact*: Affects operational procedures and pressure monitoring

**Bump Pressure**
Sudden pressure increase observed when top cement plug lands on bottom plug at float collar.
- *Significance*: Indicates displacement is complete
- *Calculation*: Differential pressure based on fluid densities and heights

**BWOC (By Weight of Cement)**
Standard method of expressing additive concentrations as percentage of dry cement weight.
- *Example*: 0.5% BWOC retarder = 0.5 lb retarder per 100 lb cement

---

## C

**Caliper Log**
Wireline log measuring actual borehole diameter vs. depth.
- *Usage*: Provides real hole size for accurate volume calculations
- *API Input*: Actual diameter data, often larger than bit size

**Capacity**
Volume per unit length of pipe or annular space.
- *Pipe Capacity*: ID² / 1029.4 (bbl/ft)
- *Annular Capacity*: (D_outer² - D_inner²) / 1029.4 (bbl/ft)

**Casing**
Steel pipe installed in wellbore to maintain integrity and provide well control.
- *Parameters*: OD, ID, weight per foot, grade, length
- *Types*: Conductor, surface, intermediate, production, liner

**Casing Head**
Equipment at surface that supports casing string and seals annulus.
- *Function*: Provides connection point for cementing equipment

**Casing Shoe**
See Float Shoe or Guide Shoe - bottom termination of casing string.

**CBL (Cement Bond Log)**
Acoustic logging tool that evaluates cement bonding to casing and formation.
- *Usage*: Post-job evaluation of cement quality
- *Interpretation*: Amplitude indicates bond quality

**Cement**
Dry powder (typically Portland cement) mixed with water and additives to form slurry that hardens in wellbore.
- *Common Types*: Class A, C, G, H (API classifications)
- *Measurement*: Sacks (94 lb standard) or bulk weight

**Cement Plug**
Volume of cement placed in open hole or casing for specific purposes.
- *Uses*: Well abandonment, lost circulation control, sidetrack operations
- *Placement*: Balanced plug, dump bailer, coiled tubing methods

**Cementing Head**
Surface equipment attached to top of casing for pumping cement and launching plugs.
- *Components*: Plug containers, pressure ports, connection to casing

**Centralizer**
Device clamped to casing exterior to center pipe in hole.
- *Purpose*: Improve cement displacement efficiency, ensure uniform sheath
- *Standoff*: Percentage of annular space maintained (67% minimum standard)

**Class H Cement**
Most common oilwell cement type, suitable for wide range of well conditions.
- *Properties*: Moderate sulfate resistance, usable to 230°F
- *Yield*: ~1.15 cu.ft/sack with standard water content

**Compressive Strength**
Mechanical strength of set cement, measured in psi.
- *Development*: Time-dependent, typically 500-3000 psi at 24 hours
- *Requirement*: Must develop sufficient strength before drilling ahead

**Conductor Casing**
First and largest casing string, typically 16" to 36" diameter.
- *Depth*: Shallow, 50-200 feet
- *Purpose*: Prevent washouts, support subsequent casing

---

## D

**Density**
Weight per unit volume of cement slurry or other fluid.
- *Units*: lb/gal (ppg) or specific gravity (SG)
- *Typical Range*: 12-19 ppg for cement slurries
- *API Parameter*: Required input for slurry design

**Differential Pressure**
Pressure difference between two points or across a barrier.
- *Cementing Context*: Pressure difference inside vs outside casing at bump

**Displacement**
Process of pumping fluid behind cement to push it from casing into annulus.
- *Displacement Volume*: Volume needed to move cement from surface to float collar
- *Formula*: Casing Capacity × Depth to Float Collar

**Displacement Fluid**
Fluid pumped behind cement to displace it into annulus.
- *Types*: Drilling mud, brine, water
- *Volume*: Calculated to push cement to float collar

---

## E

**ECD (Equivalent Circulating Density)**
Effective density exerted on formation during circulation, includes friction pressure.
- *Formula*: Static Density + (Friction Pressure / 0.052 / TVD)
- *Importance*: Must stay between pore and fracture pressure

**Excess Factor**
Percentage added to calculated annular volume to account for washouts and irregularities.
- *Typical Values*: 20-50% for open hole sections
- *Application*: Multiply open hole annular volume by (1 + Excess Factor)
- *API Input*: Required parameter, often from caliper log analysis

---

## F

**Float Collar**
Device with check valves installed 1-2 joints above casing shoe.
- *Functions*: Prevent backflow, landing point for cement plugs, secondary barrier
- *Location*: Typically 40-90 feet above shoe
- *API Parameter*: Depth (MD) required for displacement calculations

**Float Shoe**
Casing shoe containing check valve to prevent backflow.
- *Design*: Rounded nose for guiding, check valve for flow control
- *Location*: Bottom of casing string
- *API Parameter*: Depth defines casing shoe depth

**Fluid Loss**
Volume of water lost from cement slurry to formation through filtration.
- *Measurement*: mL lost in 30 minutes under standard conditions
- *Target*: <50 mL/30 min for most applications, <30 mL/30 min for gas zones
- *Additives*: Fluid loss control additives reduce filtration

**Formation**
Geological rock layer in subsurface.
- *Cementing Context*: Outer boundary of annulus in open hole sections

---

## G

**Gel Strength**
Ability of cement slurry to develop structure and resist flow after pumping stops.
- *Measurement*: Force required to initiate flow after static period
- *Importance*: Prevents gas migration during cement setting
- *Target*: 100-500 lbf/100 ft² within 30 minutes

**Grade**
Steel strength specification for casing.
- *Examples*: J-55, K-55, L-80, P-110, Q-125
- *Format*: Letter-number, where number is minimum yield strength in 1000 psi

**Guide Shoe**
Casing shoe without check valve, only guides casing.
- *Usage*: Less common than float shoe
- *Design*: Rounded nose to guide casing past obstructions

---

## H

**Halliburton Red Book**
Industry-standard reference containing capacity tables and calculation factors.
- *Official Name*: Halliburton Cementing Tables
- *Contents*: Pipe capacities, annular capacities, conversion factors
- *API Integration*: Reference data for validation

**HPHT (High Pressure High Temperature)**
Wells with extreme bottomhole conditions.
- *Definition*: >10,000 psi and >300°F
- *Cementing Challenges*: Specialized slurries, extended thickening times

---

## I

**ID (Inner Diameter)**
Internal diameter of pipe or casing.
- *Usage*: Defines flow path, critical for capacity calculations
- *API Parameter*: Required input for all tubular components

**Intermediate Casing**
Casing string between surface and production casing.
- *Typical Size*: 9-5/8" to 13-3/8"
- *Depth*: 5,000-12,000 feet
- *Purpose*: Isolate problem zones, enable deeper drilling

---

## J

**Job Design**
Engineering process of planning cement job parameters.
- *Includes*: Slurry design, volume calculations, pump schedule, equipment selection
- *Software*: VIDA Control Point 1 performs job design

---

## L

**Landing Collar**
See Float Collar

**Lead Slurry**
First cement slurry pumped, typically lighter density or different properties than tail.
- *Purpose*: May be optimized for specific upper formations

**Length (Placement Method)**
Method where cement column length is specified as input.
- *Input*: Desired length of cement column from shoe upward
- *Output*: Calculated TOC and required volume

**Liner**
Casing string that does not extend to surface, hung from previous casing.
- *Attachment*: Liner hanger at top connects to previous casing
- *Overlap*: Typically 200-500 feet overlap with previous casing

**Lost Circulation**
Loss of drilling fluid or cement into formation.
- *Causes*: Natural fractures, induced fractures, high permeability zones
- *Solutions*: LCM (lost circulation materials), reduced density slurries

**LCM (Lost Circulation Material)**
Particulate additives to seal loss zones.
- *Types*: Fibers, flakes, granular materials
- *Sizing*: Must pass through equipment restrictions

---

## M

**MD (Measured Depth)**
Distance along wellbore from surface to specific point.
- *Usage*: Standard depth reference for all cementing calculations
- *API Parameter*: Primary depth unit

**Mix Water**
Water used to mix cement slurry.
- *Types*: Fresh water, seawater, brine
- *Measurement*: Gallons per sack or total gallons
- *API Parameter*: Calculated from number of sacks and water requirement

**Mud**
See Drilling Fluid - fluid used during drilling operations

---

## O

**OD (Outer Diameter)**
External diameter of pipe or casing.
- *Usage*: Defines annular space, critical for capacity calculations
- *API Parameter*: Required for all casing specifications

**Open Hole**
Unlined wellbore section below last casing shoe.
- *Characteristics*: Variable diameter, may have washouts
- *Cementing*: Where cement contacts formation directly
- *API Parameter*: Diameter, length, excess factor required

**Offshore**
Wells drilled from marine platforms in water.
- *Characteristics*: Subsea BOP, riser, cold seabed temperature, seawater mix water
- *API Flag*: Environment type parameter

**Onshore**
Wells drilled on land.
- *Characteristics*: Surface BOP, direct access, variable climate
- *API Flag*: Environment type parameter

---

## P

**Plug**
Elastomeric device providing physical separation between fluids in casing.
- *Bottom Plug*: Has rupturable diaphragm, pumped before cement
- *Top Plug*: Solid, no diaphragm, pumped after cement
- *Function*: Prevent fluid mixing, signal job completion

**Pore Pressure**
Formation fluid pressure.
- *Units*: psi or equivalent density (ppg)
- *Constraint*: Cement density must exceed pore pressure to prevent influx

**ppg (Pounds Per Gallon)**
Standard density unit in oilfield.
- *Conversion*: 1 ppg = 0.052 psi/ft hydrostatic gradient
- *Typical Range*: 8.33 ppg (water) to 19 ppg (heavy slurries)

**Previous Casing**
Casing string installed in earlier drilling phase.
- *Relevance*: Defines outer boundary for annular volume in nested sections
- *API Parameter*: ID required for capacity calculations

**Primary Cementing**
Initial cement placement during well construction.
- *Objective*: Zonal isolation, casing support, corrosion protection
- *Timing*: Immediately after running casing

**Production Casing**
Final casing string in well, isolates production zones.
- *Typical Size*: 5-1/2" to 9-5/8"
- *Depth*: Deepest casing, often 10,000-20,000+ feet

**Pump Rate**
Volumetric flow rate during pumping.
- *Units*: bbl/min (barrels per minute)
- *Typical Range*: 4-10 bbl/min for cementing operations
- *API Parameter*: Input for each stage of pump schedule

**Pump Schedule**
Sequence of fluid stages with volumes and rates.
- *Stages*: Spacer ahead, cement, spacer behind, displacement
- *API Output*: Generated by Control Point 1

---

## R

**Rathole**
Short open hole section below casing shoe.
- *Typical Length*: 3-5 feet (minimize as much as possible)
- *Purpose*: Casing space-out, tool clearance
- *Risks*: Instability, poor cement bonding if too long
- *API Parameter*: Length, generally subtracted from cemented interval

**Retarder**
Additive that extends thickening time of cement slurry.
- *Usage*: High temperature wells, long pumping times
- *Common Types*: Lignosulfonates, organic acids
- *Concentration*: Typically 0.2-1.0% BWOC

**Rheology**
Flow characteristics of cement slurry.
- *Parameters*: Plastic viscosity, yield point, gel strength
- *Models*: Bingham Plastic, Herschel-Bulkley
- *Importance*: Affects pumping pressure and displacement efficiency

**Riser**
Large diameter pipe connecting subsea wellhead to offshore platform.
- *Typical ID*: 19-21 inches
- *Length*: Equal to water depth
- *API Parameter*: Adds significant volume to displacement calculation (offshore only)

---

## S

**Sack**
Standard unit of cement quantity; 1 sack = 94 pounds of cement.
- *API Usage*: Bulk cement specified in number of sacks
- *Conversion*: Sacks × Yield = Slurry Volume

**Safety Factor**
Extra time or volume added for contingencies.
- *Thickening Time*: Job time + 2 hours minimum
- *Volume*: Excess factor on open hole volumes

**Shoe**
See Casing Shoe, Float Shoe, Guide Shoe

**Shoe Track**
Section of casing from float collar to casing shoe.
- *Typical Length*: 30-90 feet (one or two joints)
- *Volume*: Must be included in total cement calculation
- *Formula*: Shoe Track Volume = Casing Capacity × Shoe Track Length

**Slurry**
Pumpable mixture of cement, water, and additives.
- *Components*: Dry cement + mix water + chemical additives
- *Properties*: Density, yield, thickening time, compressive strength

**Slurry Yield**
Volume of slurry produced per unit weight of cement.
- *Units*: cu.ft/sack (cubic feet per 94-lb sack)
- *Typical Values*: 1.15-1.18 cu.ft/sack for Class H
- *API Parameter*: Required input for converting sacks to volume

**Spacer**
Fluid pumped before and after cement to separate it from other fluids.
- *Purpose*: Prevent contamination, improve mud removal
- *Typical Volume*: 10-20 barrels
- *Types*: Water-based, chemical washes, weighted spacers

**Surface Casing**
Second casing string, protects freshwater and provides well control.
- *Typical Size*: 13-3/8" to 20"
- *Depth*: 1,000-3,000 feet
- *Requirement*: Usually must be cemented to surface (regulatory)

---

## T

**Tail Slurry**
Second cement slurry pumped, typically heavier or different properties than lead.
- *Purpose*: Optimize shoe strength, specific formation requirements

**TD (Total Depth)**
Deepest point of wellbore.
- *Usage*: Reference point for depth measurements
- *Cementing*: Usually equal to casing shoe depth

**Thickening Time**
Time until cement slurry becomes unpumpable (reaches 70 Bc on consistometer).
- *Measurement*: HPHT consistometer under simulated downhole conditions
- *Design Criteria*: Must exceed job time + safety factor (minimum 2 hours)
- *API Relevance*: Ensures slurry remains pumpable during operation

**TOC (Top of Cement)**
Highest depth where cement is placed in annulus.
- *Measurement*: Depth (MD) from surface
- *Calculation*: Based on volume and annular capacity
- *Target*: Specified by well design or regulations
- *API Parameter*: Key output or input depending on placement method

**Top of Fluid (Placement Method)**
Method where target TOC depth is specified as input.
- *Input*: Desired TOC depth
- *Output*: Calculated cement volume and sacks

**TVD (True Vertical Depth)**
Vertical distance from surface to specific point.
- *Usage*: Pressure calculations, temperature predictions
- *Difference from MD*: In deviated wells, TVD < MD

---

## U

**Under-Displacement**
Intentionally pumping less displacement volume than calculated theoretical.
- *Typical Amount*: 1-3 barrels
- *Purpose*: Avoid over-pressure, allow hydrostatic balance, prevent annular fluid entering casing

---

## V

**VIDA (Verified Integrated Design Application)**
Halliburton's cementing software platform.
- *Components*: Job design, hydraulics simulation, real-time monitoring
- *Control Point 1*: Slurry design and pump schedule module

**Volume (Placement Method)**
Method where slurry volume is specified directly as input.
- *Input*: Desired cement volume (barrels)
- *Output*: Calculated TOC and cement column height

---

## W

**Washout**
Enlarged section of wellbore due to formation erosion.
- *Effect*: Increases actual hole diameter above bit size
- *Compensation*: Excess factor applied to open hole calculations
- *Detection*: Caliper log measures actual diameter

**Water Requirement**
Volume of water needed per sack of cement.
- *Units*: Gallons per sack (gal/sack)
- *Typical Values*: 4.3-5.2 gal/sack depending on cement class and additives
- *API Parameter*: Required input for calculating mix water

**Wellbore**
Drilled hole in earth's subsurface.
- *Components*: Open hole sections, cased sections, nested casings
- *Geometry*: Defined by diameters, depths, and transitions

**Wellhead**
Equipment assembly at surface or seabed providing pressure control and casing support.
- *Location*: Surface (onshore), seabed (offshore subsea)

**WOC (Wait On Cement)**
Time period after cementing to allow cement to set before continuing operations.
- *Typical Duration*: 8-24 hours
- *Activities*: Cement strength development, pressure testing, bond log evaluation

---

## Y

**Yield**
See Slurry Yield

---

## Z

**Zonal Isolation**
Primary objective of cementing - preventing fluid communication between formations.
- *Achievement*: Complete cement sheath with good bonding
- *Validation*: Pressure testing, cement bond logs

---

## Calculation Quick Reference

### Key Formulas

```
Annular Capacity (bbl/ft) = (D_outer² - D_inner²) / 1029.4

Pipe Capacity (bbl/ft) = D_ID² / 1029.4

Volume (bbl) = Capacity × Length

Number of Sacks = Volume_cuft / Yield_cuft/sack

Mix Water (gal) = Sacks × Water_Requirement_gal/sack

Displacement Volume = Casing_Capacity × Depth_to_Float_Collar

Pump Time (min) = Volume (bbl) / Pump_Rate (bbl/min)
```

### Unit Conversions

```
1 barrel (bbl) = 42 US gallons = 5.614 cubic feet
1 sack cement = 94 pounds
1 ppg = 0.052 psi/ft hydrostatic gradient
1 cubic foot = 7.48 gallons
```

---

## API JSON Field Naming Conventions

| Concept | API Field Name | Type | Unit |
|---------|----------------|------|------|
| Casing Outer Diameter | `casingOD` | number | inches |
| Casing Inner Diameter | `casingID` | number | inches |
| Measured Depth | `md` or `measuredDepth` | number | feet |
| Float Collar Depth | `floatCollarMD` | number | feet |
| Casing Shoe Depth | `shoeMD` or `casingShoe` | number | feet |
| Annular Capacity | `annularCapacity` | number | bbl/ft |
| Slurry Density | `density` | number | ppg |
| Slurry Yield | `yield` | number | cuft/sack |
| Water Requirement | `waterRequirement` | number | gal/sack |
| Target TOC | `targetTOC` | number | feet |
| Pump Rate | `pumpRate` | number | bbl/min |
| Excess Factor | `excessFactor` | number | decimal (0.20 = 20%) |

---

## Document Version

Version: 1.0
Created for: VIDA Control Point 1 Development Team
Last Updated: November 2025

