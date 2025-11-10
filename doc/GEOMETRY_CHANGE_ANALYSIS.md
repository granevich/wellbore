# Geometry Change Analysis

## ✅ STATUS: IMPLEMENTED (Nov 9, 2025)

**The fix has been successfully implemented. See `GEOMETRY_CHANGE_FIX_VERIFICATION.md` for verification guide.**

---

## Current Issue

### Problem Identified
The current calculation logic has a **critical flaw** when inner geometry changes occur within an outer geometry segment.

### Current Behavior
```javascript
function findOverlappingInnerSegment(innerSegments, outerSegment) {
  // Finds inner segment that covers the TOP of the outer segment
  for (const inner of innerSegments) {
    if (inner.TopMeasuredDepth <= outerSegment.TopMeasuredDepth &&
        inner.BottomMeasuredDepth >= outerSegment.TopMeasuredDepth) {
      return inner;
    }
  }
  return innerSegments[innerSegments.length - 1];
}
```

This finds **only one** inner segment (the one at the top) and uses its OD for the **entire** outer segment calculation.

### Example Scenario

```
Depth Range    Inner Geometry              Outer Geometry
0 - 5,000 ft   Casing (OD: 9.625")    →   Open Hole (ID: 12.25")
5,000 - 8,000  Drill Pipe (OD: 5.0")  →   Open Hole (ID: 12.25")  ← SAME OUTER SEGMENT
8,000 - 10,000 HWDP (OD: 6.625")      →   Open Hole (ID: 12.25")  ← SAME OUTER SEGMENT
```

### Current Calculation (INCORRECT)
```
Outer segment: Open Hole 0-10,000 ft
Inner segment found: Casing (OD: 9.625") ← Uses only this OD
Annular capacity = π/4 × (12.25² - 9.625²) = 56.3 bbl/1000ft
Volume = 56.3 × 10,000 = 563 bbl ← WRONG!
```

### Correct Calculation Should Be
```
Segment 1: 0-5,000 ft
  Annular capacity = π/4 × (12.25² - 9.625²) = 56.3 bbl/1000ft
  Volume = 56.3 × 5,000 = 281.5 bbl

Segment 2: 5,000-8,000 ft  
  Annular capacity = π/4 × (12.25² - 5.0²) = 107.5 bbl/1000ft
  Volume = 107.5 × 3,000 = 322.5 bbl

Segment 3: 8,000-10,000 ft
  Annular capacity = π/4 × (12.25² - 6.625²) = 83.1 bbl/1000ft
  Volume = 83.1 × 2,000 = 166.2 bbl

Total = 770.2 bbl ← CORRECT
vs 563 bbl ← WRONG (37% error!)
```

## Impact Assessment

### Scenarios Where This Matters

1. **Open Hole Section with Multiple Inner Components**
   - Example: Casing → Drill Pipe → HWDP → Drill Collar → BHA
   - Current: Uses only Casing OD for entire open hole
   - Error: Significant undercalculation of annular volume

2. **Casing String with Varying Inner Strings**
   - Example: Production casing with tubing at top, drill pipe below
   - Current: Uses only tubing OD
   - Error: Incorrect annular volume calculation

3. **Complex Well Geometries**
   - Multiple transitions in inner string
   - Varying pipe diameters
   - Error compounds with each transition

### Real-World Impact

- **Volume Calculations**: 20-50% error in annular volumes (depending on OD changes)
- **Pump Schedules**: Incorrect volume estimates → wrong pumping times
- **Cement Jobs**: Under/over estimation of cement required
- **Circulating Volumes**: Wrong total circulated volume

## Recommended Solution

### Approach: Split Outer Segments by Inner Geometry Changes

```javascript
function calculateOuterVolumesWithInnerChanges(outerSegments, innerSegments) {
  const outerCalculations = [];
  
  for (const outerSeg of outerSegments) {
    // Find all inner segments that overlap with this outer segment
    const overlappingInner = innerSegments.filter(inner =>
      inner.BottomMeasuredDepth > outerSeg.TopMeasuredDepth &&
      inner.TopMeasuredDepth < outerSeg.BottomMeasuredDepth
    );
    
    // For each overlapping inner segment, calculate the corresponding outer volume
    for (const inner of overlappingInner) {
      const topDepth = Math.max(outerSeg.TopMeasuredDepth, inner.TopMeasuredDepth);
      const bottomDepth = Math.min(outerSeg.BottomMeasuredDepth, inner.BottomMeasuredDepth);
      const length = bottomDepth - topDepth;
      
      // Create a sub-segment for this depth range
      const subSegment = {
        ...outerSeg,
        TopMeasuredDepth: topDepth,
        BottomMeasuredDepth: bottomDepth,
        Length: length
      };
      
      // Calculate with the correct pipe OD
      const pipeOD = inner.OuterDiameter;
      let calc;
      if (outerSeg.ComponentType === "Casing") {
        calc = calculateAnnulusInCasing(subSegment, pipeOD);
      } else if (outerSeg.ComponentType === "Open Hole") {
        calc = calculateAnnulusInOpenHole(subSegment, pipeOD);
      }
      
      if (calc) {
        outerCalculations.push({
          ...calc,
          currentPipeOD: pipeOD,
          innerComponent: inner.ComponentType // Track which inner component
        });
      }
    }
  }
  
  return outerCalculations;
}
```

### Benefits

1. **Accurate Calculations**: Each depth interval uses the correct pipe OD
2. **Better Visualization**: Schematic can show geometry changes accurately
3. **Detailed Breakdown**: See exactly which inner component is in which outer section
4. **Correct Volumes**: No more under/over estimation

### Visualization Impact

The schematic would show:
- Multiple outer segments with different colors/labels based on inner geometry
- Clear boundaries where geometry changes
- Accurate representation of annular spaces

## Next Steps

1. **Implement** the new calculation logic
2. **Test** with various wellbore configurations
3. **Update** visualization to show sub-segments
4. **Validate** against existing VIDA data
5. **Document** the improvement

## Conclusion

**YES, we absolutely need to account for geometry changes between inner and outer geometry, and it DOES impact current calculations significantly.**

The current implementation produces incorrect results whenever inner geometry changes within an outer segment, which is common in real wellbores.
