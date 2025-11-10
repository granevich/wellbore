/**
 * Wellbore Geometry Volume Calculations
 * Based on production formulas from VIDA cementing operations
 */

// Conversion constant: 1 bbl = 1029.4 in³/ft (industry standard for wellbore volume calculations)
const CAPACITY_CONSTANT = 1029.4;

/**
 * Calculate pipe capacity in bbl/ft
 * @param {number} innerDiameter - ID in inches
 * @returns {number} Capacity in bbl/ft
 */
export function calculatePipeCapacity(innerDiameter) {
  return (innerDiameter ** 2) / CAPACITY_CONSTANT;
}

/**
 * Calculate annular capacity in bbl/ft
 * @param {number} outerDiameter - Outer diameter in inches
 * @param {number} innerDiameter - Inner diameter in inches
 * @returns {number} Capacity in bbl/ft
 */
export function calculateAnnularCapacity(outerDiameter, innerDiameter) {
  return (outerDiameter ** 2 - innerDiameter ** 2) / CAPACITY_CONSTANT;
}

/**
 * Calculate inner geometry volume for a pipe segment
 * @param {object} segment - Inner geometry segment
 * @returns {object} Volume calculation details
 */
export function calculateInnerVolume(segment) {
  const capacity = calculatePipeCapacity(segment.InnerDiameter);
  
  let length = segment.Length;
  let shoeTrackVolume = 0;
  let shoeTrackLength = 0;
  
  // Handle shoe track if present (casing only)
  if (segment.ComponentType === "Casing") {
    if (segment.ShoeTrackLength) {
      shoeTrackLength = segment.ShoeTrackLength;
      length = segment.Length - segment.ShoeTrackLength;
    }
    
    if (segment.ShoeTrackVolume) {
      shoeTrackVolume = segment.ShoeTrackVolume;
    } else if (segment.ShoeTrackLength) {
      shoeTrackVolume = capacity * segment.ShoeTrackLength;
    }
  }
  
  const pipeVolume = capacity * length;
  const totalVolume = pipeVolume + shoeTrackVolume;
  
  return {
    segmentId: segment.GeometryId,
    componentType: segment.ComponentType,
    capacity,
    length,
    pipeVolume,
    shoeTrackVolume,
    shoeTrackLength,
    totalVolume,
    topDepth: segment.TopMeasuredDepth,
    bottomDepth: segment.BottomMeasuredDepth,
    innerDiameter: segment.InnerDiameter,
    outerDiameter: segment.OuterDiameter
  };
}


/**
 * Calculate outer geometry volume for annulus in casing
 * @param {object} segment - Outer geometry segment (casing)
 * @param {number} currentPipeOD - Current pipe outer diameter
 * @returns {object} Volume calculation details
 */
export function calculateAnnulusInCasing(segment, currentPipeOD) {
  const prevCasingID = segment.InnerDiameter;
  const capacity = calculateAnnularCapacity(prevCasingID, currentPipeOD);
  const volume = capacity * segment.Length;
  
  return {
    segmentId: segment.GeometryId,
    componentType: segment.ComponentType,
    capacity,
    length: segment.Length,
    volume,
    topDepth: segment.TopMeasuredDepth,
    bottomDepth: segment.BottomMeasuredDepth,
    prevCasingID,
    currentPipeOD
  };
}

/**
 * Calculate outer geometry volume for annulus in open hole
 * @param {object} segment - Outer geometry segment (open hole)
 * @param {number} currentPipeOD - Current pipe outer diameter
 * @returns {object} Volume calculation details
 */
export function calculateAnnulusInOpenHole(segment, currentPipeOD) {
  const holeDiameter = segment.InnerDiameter;
  const baseCapacity = calculateAnnularCapacity(holeDiameter, currentPipeOD);
  
  // Apply excess factor if present
  let excessFactor = 1.0;
  if (segment.AnnularExcess != null) {
    excessFactor = 1.0 + (segment.AnnularExcess / 100.0);
  }
  
  const effectiveCapacity = baseCapacity * excessFactor;
  
  // Adjust for rathole if present
  let effectiveLength = segment.Length;
  if (segment.RatholeLength != null) {
    effectiveLength = segment.Length - segment.RatholeLength;
  }
  
  const volume = effectiveCapacity * effectiveLength;
  
  return {
    segmentId: segment.GeometryId,
    componentType: segment.ComponentType,
    baseCapacity,
    excessFactor,
    effectiveCapacity,
    length: segment.Length,
    ratholeLength: segment.RatholeLength || 0,
    effectiveLength,
    volume,
    topDepth: segment.TopMeasuredDepth,
    bottomDepth: segment.BottomMeasuredDepth,
    holeDiameter,
    currentPipeOD,
    annularExcess: segment.AnnularExcess || 0
  };
}

/**
 * Calculate total circulated volume from geometry segments
 * @param {array} segments - Array of geometry segments
 * @returns {object} Complete calculation results
 */
export function calculateCirculatedVolume(segments) {
  if (!segments || segments.length === 0) {
    return null;
  }
  
  // Separate inner and outer segments
  const innerSegments = segments.filter(s => s.GeometryType === "InnerGeometry");
  const outerSegments = segments.filter(s => s.GeometryType === "OuterGeometry");
  
  // Calculate inner volumes
  const innerCalculations = innerSegments.map(seg => calculateInnerVolume(seg));
  const totalInnerVolume = innerCalculations.reduce((sum, calc) => sum + calc.totalVolume, 0);
  
  // Calculate outer volumes - split by inner geometry changes
  const outerCalculations = [];
  let totalOuterVolume = 0;
  
  for (const outerSeg of outerSegments) {
    // Find ALL inner segments that overlap with this outer segment
    const overlappingInner = innerSegments.filter(inner =>
      inner.BottomMeasuredDepth > outerSeg.TopMeasuredDepth &&
      inner.TopMeasuredDepth < outerSeg.BottomMeasuredDepth
    );
    
    if (overlappingInner.length === 0) {
      // Fallback: use last inner segment if no overlap found
      overlappingInner.push(innerSegments[innerSegments.length - 1]);
    }
    
    // For each overlapping inner segment, calculate the corresponding outer volume
    for (const inner of overlappingInner) {
      // Calculate the depth range where both segments overlap
      const topDepth = Math.max(outerSeg.TopMeasuredDepth, inner.TopMeasuredDepth);
      const bottomDepth = Math.min(outerSeg.BottomMeasuredDepth, inner.BottomMeasuredDepth);
      const length = bottomDepth - topDepth;
      
      // Skip if there's no actual overlap (edge case)
      if (length <= 0) continue;
      
      // Create a sub-segment for this specific depth range
      const subSegment = {
        ...outerSeg,
        TopMeasuredDepth: topDepth,
        BottomMeasuredDepth: bottomDepth,
        Length: length
      };
      
      // Calculate with the correct pipe OD for this depth range
      const pipeOD = inner.OuterDiameter;
      let calc;
      if (outerSeg.ComponentType === "Casing" || 
          outerSeg.ComponentType === "Casing/Liner" || 
          outerSeg.ComponentType === "Liner") {
        calc = calculateAnnulusInCasing(subSegment, pipeOD);
      } else if (outerSeg.ComponentType === "Open Hole") {
        calc = calculateAnnulusInOpenHole(subSegment, pipeOD);
      }
      
      if (calc) {
        // Add metadata about the inner component for better tracking
        calc.innerComponent = inner.ComponentType;
        calc.innerSegmentId = inner.GeometryId;
        outerCalculations.push(calc);
        totalOuterVolume += calc.volume;
      }
    }
  }
  
  const totalCirculatedVolume = totalInnerVolume + totalOuterVolume;
  
  // Calculate depth coverage for validation and debugging
  const depthCoverage = {
    innerDepthRange: innerSegments.length > 0 ? {
      top: Math.min(...innerSegments.map(s => s.TopMeasuredDepth)),
      bottom: Math.max(...innerSegments.map(s => s.BottomMeasuredDepth))
    } : null,
    outerDepthRange: outerSegments.length > 0 ? {
      top: Math.min(...outerSegments.map(s => s.TopMeasuredDepth)),
      bottom: Math.max(...outerSegments.map(s => s.BottomMeasuredDepth))
    } : null
  };
  
  // Extract job info
  const jobInfo = segments[0] ? {
    jobCode: segments[0].JobCode,
    jobName: segments[0].JobName,
    wellNumber: segments[0].WellNumber
  } : {};
  
  return {
    jobInfo,
    depthCoverage,
    innerCalculations,
    outerCalculations,
    totalInnerVolume,
    totalOuterVolume,
    totalCirculatedVolume,
    innerPercentage: totalCirculatedVolume > 0 ? (totalInnerVolume / totalCirculatedVolume) * 100 : 0,
    outerPercentage: totalCirculatedVolume > 0 ? (totalOuterVolume / totalCirculatedVolume) * 100 : 0
  };
}

/**
 * Format number to fixed decimal places
 * @param {number} value - Number to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number
 */
export function formatNumber(value, decimals = 1) {
  if (value == null || isNaN(value)) return '0';
  return Number(value).toFixed(decimals);
}
