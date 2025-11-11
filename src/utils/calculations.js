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

      // Check for negative length
      if (length < 0) {
        console.error(`❌ ERROR: Shoe track length (${shoeTrackLength} ft) exceeds segment length (${segment.Length} ft) for ${segment.ComponentType}`);
        console.error('  Segment:', segment);
        length = 0; // Prevent negative volume
      }
    }

    if (segment.ShoeTrackVolume) {
      shoeTrackVolume = segment.ShoeTrackVolume;
    } else if (segment.ShoeTrackLength) {
      shoeTrackVolume = capacity * segment.ShoeTrackLength;
    }
  }

  const pipeVolume = capacity * length;
  const totalVolume = pipeVolume + shoeTrackVolume;

  // Validation check
  if (totalVolume < 0) {
    console.error(`❌ ERROR: Negative inner volume calculated for ${segment.ComponentType}`);
    console.error('  Capacity:', capacity, 'bbl/ft');
    console.error('  Length:', length, 'ft');
    console.error('  Pipe Volume:', pipeVolume, 'bbl');
    console.error('  Shoe Track Volume:', shoeTrackVolume, 'bbl');
    console.error('  Total Volume:', totalVolume, 'bbl');
  }
  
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
  let ratholeLength = segment.RatholeLength || 0;

  if (segment.RatholeLength != null) {
    effectiveLength = segment.Length - segment.RatholeLength;

    // Check for negative effective length
    if (effectiveLength < 0) {
      console.error(`❌ ERROR: Rathole length (${segment.RatholeLength} ft) exceeds segment length (${segment.Length} ft) for ${segment.ComponentType}`);
      console.error('  Segment:', segment);
      effectiveLength = 0; // Prevent negative volume
    }
  }

  const volume = effectiveCapacity * effectiveLength;

  // Validation check
  if (volume < 0) {
    console.error(`❌ ERROR: Negative outer volume calculated for ${segment.ComponentType}`);
    console.error('  Base Capacity:', baseCapacity, 'bbl/ft');
    console.error('  Effective Capacity:', effectiveCapacity, 'bbl/ft');
    console.error('  Length:', segment.Length, 'ft');
    console.error('  Rathole Length:', ratholeLength, 'ft');
    console.error('  Effective Length:', effectiveLength, 'ft');
    console.error('  Volume:', volume, 'bbl');
  }
  
  return {
    segmentId: segment.GeometryId,
    componentType: segment.ComponentType,
    baseCapacity,
    excessFactor,
    effectiveCapacity,
    length: segment.Length,
    ratholeLength,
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
    console.warn('calculateCirculatedVolume: No segments provided');
    return null;
  }

  console.log('calculateCirculatedVolume: Processing', segments.length, 'segments');

  // Separate inner and outer segments
  const innerSegments = segments.filter(s => s.GeometryType === "InnerGeometry");
  const outerSegments = segments.filter(s => s.GeometryType === "OuterGeometry");

  console.log('Inner segments:', innerSegments.length, 'Outer segments:', outerSegments.length);

  // Calculate inner volumes
  const innerCalculations = innerSegments.map(seg => calculateInnerVolume(seg));
  const totalInnerVolume = innerCalculations.reduce((sum, calc) => sum + calc.totalVolume, 0);

  console.log('Inner calculations completed. Total inner volume:', totalInnerVolume);

  // Calculate outer volumes - split by inner geometry changes
  const outerCalculations = [];
  let totalOuterVolume = 0;

  for (const outerSeg of outerSegments) {
    console.log('Processing outer segment:', outerSeg.ComponentType,
                `${outerSeg.TopMeasuredDepth}-${outerSeg.BottomMeasuredDepth}ft`);

    // Find ALL inner segments that overlap with this outer segment
    let overlappingInner = innerSegments.filter(inner =>
      inner.BottomMeasuredDepth > outerSeg.TopMeasuredDepth &&
      inner.TopMeasuredDepth < outerSeg.BottomMeasuredDepth
    );

    console.log('Found', overlappingInner.length, 'overlapping inner segments');

    if (overlappingInner.length === 0) {
      if (innerSegments.length === 0) {
        console.error('Cannot calculate outer volume: No inner geometry segments exist');
        continue;
      }

      // Find the deepest inner segment (the one that goes the lowest)
      const deepestInner = innerSegments.reduce((deepest, current) =>
        current.BottomMeasuredDepth > deepest.BottomMeasuredDepth ? current : deepest
      );

      // Use the deepest inner segment for the entire outer segment
      // This handles cases where outer geometry extends beyond inner geometry
      console.warn(`No overlap found. Using deepest inner segment (${deepestInner.ComponentType}, 0-${deepestInner.BottomMeasuredDepth}ft) with OD=${deepestInner.OuterDiameter}" for entire outer segment`);
      overlappingInner = [deepestInner];
    }
    
    // For each overlapping inner segment, calculate the corresponding outer volume
    for (const inner of overlappingInner) {
      // Check if there's actual overlap or if we're using fallback
      const hasOverlap = inner.BottomMeasuredDepth > outerSeg.TopMeasuredDepth &&
                         inner.TopMeasuredDepth < outerSeg.BottomMeasuredDepth;

      let topDepth, bottomDepth, length;

      if (hasOverlap) {
        // Calculate the depth range where both segments overlap
        topDepth = Math.max(outerSeg.TopMeasuredDepth, inner.TopMeasuredDepth);
        bottomDepth = Math.min(outerSeg.BottomMeasuredDepth, inner.BottomMeasuredDepth);
        length = bottomDepth - topDepth;
      } else {
        // No overlap - use the entire outer segment with the inner segment's OD
        topDepth = outerSeg.TopMeasuredDepth;
        bottomDepth = outerSeg.BottomMeasuredDepth;
        length = outerSeg.Length;
      }

      // Skip if length is invalid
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
      console.log(`  Calculating for overlap ${topDepth}-${bottomDepth}ft, length=${length}ft, pipeOD=${pipeOD}"`);

      let calc;
      if (outerSeg.ComponentType === "Casing" ||
          outerSeg.ComponentType === "Casing/Liner" ||
          outerSeg.ComponentType === "Liner") {
        calc = calculateAnnulusInCasing(subSegment, pipeOD);
        console.log('  Annulus in Casing calculation:', calc);
      } else if (outerSeg.ComponentType === "Open Hole") {
        calc = calculateAnnulusInOpenHole(subSegment, pipeOD);
        console.log('  Open Hole calculation:', calc);
      }

      if (calc) {
        // Add metadata about the inner component for better tracking
        calc.innerComponent = inner.ComponentType;
        calc.innerSegmentId = inner.GeometryId;
        outerCalculations.push(calc);
        totalOuterVolume += calc.volume;
        console.log(`  Added outer volume: ${calc.volume} bbl (Total so far: ${totalOuterVolume})`);
      }
    }
  }

  console.log('Outer calculations completed. Total outer volume:', totalOuterVolume);
  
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
