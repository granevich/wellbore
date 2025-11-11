/**
 * Wellbore Geometry Validation Rules
 * Based on industry standards for onshore and offshore oil & gas wells
 *
 * References:
 * - API (American Petroleum Institute) standards
 * - Typical casing programs for onshore/offshore wells
 * - Standard drill pipe and casing specifications
 */

// Industry standard ranges for wellbore components
export const WELLBORE_SPECS = {
  // Maximum realistic well depth (ft)
  MAX_DEPTH: 35000,

  // Minimum wall thickness for pipe integrity (inches)
  MIN_WALL_THICKNESS: 0.2,

  // Drill Pipe specifications (Inner Geometry)
  DRILL_PIPE: {
    OD_MIN: 2.375,
    OD_MAX: 7.625,
    ID_MIN: 1.75,
    ID_MAX: 6.0,
    COMMON_SIZES: [2.375, 2.875, 3.5, 4.0, 4.5, 5.0, 5.5],
    TYPICAL_DEPTH_MAX: 30000
  },

  // Casing specifications (Inner Geometry)
  CASING: {
    OD_MIN: 4.5,
    OD_MAX: 20.0,
    ID_MIN: 4.0,
    ID_MAX: 19.0,
    COMMON_SIZES: [4.5, 5.0, 5.5, 7.0, 9.625, 13.375, 16.0, 18.625, 20.0],
    SURFACE_DEPTH_MIN: 300,
    SURFACE_DEPTH_MAX: 5000,
    PRODUCTION_DEPTH_MAX: 30000,
    SHOE_TRACK_LENGTH_MAX: 200,
    SHOE_TRACK_VOLUME_MAX: 50
  },

  // Liner specifications (Inner Geometry)
  LINER: {
    OD_MIN: 4.5,
    OD_MAX: 13.375,
    ID_MIN: 4.0,
    ID_MAX: 12.5,
    TYPICAL_DEPTH_MIN: 3000,
    TYPICAL_DEPTH_MAX: 30000
  },

  // Open Hole specifications (Outer Geometry)
  OPEN_HOLE: {
    DIAMETER_MIN: 6.0,
    DIAMETER_MAX: 36.0,
    COMMON_SIZES: [6.0, 6.125, 7.875, 8.5, 8.75, 12.25, 17.5, 26.0, 36.0],
    ANNULAR_EXCESS_MIN: 0,
    ANNULAR_EXCESS_MAX: 50,
    ANNULAR_EXCESS_TYPICAL: 15,
    RATHOLE_MIN: 0,
    RATHOLE_MAX: 100,
    RATHOLE_TYPICAL: 40,
    CLEARANCE_MIN: 0.75  // Minimum clearance between hole and casing
  },

  // Outer Casing specifications (Outer Geometry)
  OUTER_CASING: {
    OD_MIN: 4.5,
    OD_MAX: 30.0,
    ID_MIN: 4.0,
    ID_MAX: 29.0,
    CONDUCTOR_SIZE_MIN: 18.0,
    CONDUCTOR_SIZE_MAX: 30.0,
    CONDUCTOR_DEPTH_MAX: 300
  }
};

/**
 * Validation severity levels
 */
export const SEVERITY = {
  ERROR: 'error',      // Prevents submission - must be fixed
  WARNING: 'warning',  // Questionable but allowed - should review
  INFO: 'info'         // Informational only
};

/**
 * Validate a single segment's dimensions
 */
export function validateSegmentDimensions(segment) {
  const issues = [];
  const { GeometryType, ComponentType, TopMeasuredDepth, BottomMeasuredDepth,
          Length, InnerDiameter, OuterDiameter, AnnularExcess, RatholeLength,
          ShoeTrackLength, ShoeTrackVolume } = segment;

  // 1. Depth validations
  if (TopMeasuredDepth < 0) {
    issues.push({
      severity: SEVERITY.ERROR,
      field: 'TopMeasuredDepth',
      message: 'Top depth cannot be negative'
    });
  }

  if (BottomMeasuredDepth > WELLBORE_SPECS.MAX_DEPTH) {
    issues.push({
      severity: SEVERITY.WARNING,
      field: 'BottomMeasuredDepth',
      message: `Depth exceeds ${WELLBORE_SPECS.MAX_DEPTH} ft - extremely deep well`
    });
  }

  if (BottomMeasuredDepth <= TopMeasuredDepth) {
    issues.push({
      severity: SEVERITY.ERROR,
      field: 'BottomMeasuredDepth',
      message: 'Bottom depth must be greater than top depth'
    });
  }

  const calculatedLength = BottomMeasuredDepth - TopMeasuredDepth;
  if (Math.abs(Length - calculatedLength) > 0.1) {
    issues.push({
      severity: SEVERITY.ERROR,
      field: 'Length',
      message: `Length mismatch: should be ${calculatedLength.toFixed(2)} ft`
    });
  }

  // 2. Diameter validations
  if (InnerDiameter <= 0) {
    issues.push({
      severity: SEVERITY.ERROR,
      field: 'InnerDiameter',
      message: 'Inner diameter must be positive'
    });
  }

  // Inner Geometry validations
  if (GeometryType === 'InnerGeometry') {
    if (!OuterDiameter || OuterDiameter <= 0) {
      issues.push({
        severity: SEVERITY.ERROR,
        field: 'OuterDiameter',
        message: 'Outer diameter is required for inner geometry'
      });
    } else {
      const wallThickness = (OuterDiameter - InnerDiameter) / 2;

      if (OuterDiameter <= InnerDiameter) {
        issues.push({
          severity: SEVERITY.ERROR,
          field: 'OuterDiameter',
          message: 'Outer diameter must be greater than inner diameter'
        });
      } else if (wallThickness < WELLBORE_SPECS.MIN_WALL_THICKNESS) {
        issues.push({
          severity: SEVERITY.WARNING,
          field: 'OuterDiameter',
          message: `Wall thickness (${wallThickness.toFixed(3)}") is very thin - typical minimum is ${WELLBORE_SPECS.MIN_WALL_THICKNESS}"`
        });
      }
    }

    // Component-specific validations
    if (ComponentType === 'Drill Pipe') {
      const specs = WELLBORE_SPECS.DRILL_PIPE;

      if (OuterDiameter < specs.OD_MIN || OuterDiameter > specs.OD_MAX) {
        issues.push({
          severity: SEVERITY.WARNING,
          field: 'OuterDiameter',
          message: `Drill pipe OD (${OuterDiameter}") outside typical range (${specs.OD_MIN}" - ${specs.OD_MAX}")`
        });
      }

      if (InnerDiameter < specs.ID_MIN || InnerDiameter > specs.ID_MAX) {
        issues.push({
          severity: SEVERITY.WARNING,
          field: 'InnerDiameter',
          message: `Drill pipe ID (${InnerDiameter}") outside typical range (${specs.ID_MIN}" - ${specs.ID_MAX}")`
        });
      }

      if (BottomMeasuredDepth > specs.TYPICAL_DEPTH_MAX) {
        issues.push({
          severity: SEVERITY.INFO,
          field: 'BottomMeasuredDepth',
          message: `Drill pipe depth (${BottomMeasuredDepth} ft) exceeds typical maximum (${specs.TYPICAL_DEPTH_MAX} ft)`
        });
      }
    }

    if (ComponentType === 'Casing') {
      const specs = WELLBORE_SPECS.CASING;

      if (OuterDiameter < specs.OD_MIN || OuterDiameter > specs.OD_MAX) {
        issues.push({
          severity: SEVERITY.WARNING,
          field: 'OuterDiameter',
          message: `Casing OD (${OuterDiameter}") outside typical range (${specs.OD_MIN}" - ${specs.OD_MAX}")`
        });
      }

      // Check if this might be surface casing based on depth
      if (BottomMeasuredDepth <= specs.SURFACE_DEPTH_MAX) {
        if (OuterDiameter < 9.0) {
          issues.push({
            severity: SEVERITY.INFO,
            field: 'OuterDiameter',
            message: `Surface casing typically uses larger sizes (9 5/8", 13 3/8")`
          });
        }
      }

      // Shoe track validations
      if (ShoeTrackLength !== null && ShoeTrackLength !== undefined) {
        if (ShoeTrackLength < 0) {
          issues.push({
            severity: SEVERITY.ERROR,
            field: 'ShoeTrackLength',
            message: 'Shoe track length cannot be negative'
          });
        } else if (ShoeTrackLength > specs.SHOE_TRACK_LENGTH_MAX) {
          issues.push({
            severity: SEVERITY.WARNING,
            field: 'ShoeTrackLength',
            message: `Shoe track length (${ShoeTrackLength} ft) exceeds typical maximum (${specs.SHOE_TRACK_LENGTH_MAX} ft)`
          });
        }
      }

      if (ShoeTrackVolume !== null && ShoeTrackVolume !== undefined) {
        if (ShoeTrackVolume < 0) {
          issues.push({
            severity: SEVERITY.ERROR,
            field: 'ShoeTrackVolume',
            message: 'Shoe track volume cannot be negative'
          });
        } else if (ShoeTrackVolume > specs.SHOE_TRACK_VOLUME_MAX) {
          issues.push({
            severity: SEVERITY.WARNING,
            field: 'ShoeTrackVolume',
            message: `Shoe track volume (${ShoeTrackVolume} bbl) seems very large`
          });
        }
      }
    }

    if (ComponentType === 'Liner') {
      const specs = WELLBORE_SPECS.LINER;

      if (OuterDiameter < specs.OD_MIN || OuterDiameter > specs.OD_MAX) {
        issues.push({
          severity: SEVERITY.WARNING,
          field: 'OuterDiameter',
          message: `Liner OD (${OuterDiameter}") outside typical range (${specs.OD_MIN}" - ${specs.OD_MAX}")`
        });
      }

      if (TopMeasuredDepth < specs.TYPICAL_DEPTH_MIN) {
        issues.push({
          severity: SEVERITY.INFO,
          field: 'TopMeasuredDepth',
          message: `Liner typically starts deeper than ${specs.TYPICAL_DEPTH_MIN} ft`
        });
      }
    }
  }

  // Outer Geometry validations
  if (GeometryType === 'OuterGeometry') {
    if (ComponentType === 'Open Hole') {
      const specs = WELLBORE_SPECS.OPEN_HOLE;

      if (InnerDiameter < specs.DIAMETER_MIN || InnerDiameter > specs.DIAMETER_MAX) {
        issues.push({
          severity: SEVERITY.WARNING,
          field: 'InnerDiameter',
          message: `Open hole diameter (${InnerDiameter}") outside typical range (${specs.DIAMETER_MIN}" - ${specs.DIAMETER_MAX}")`
        });
      }

      // Annular excess validation
      if (AnnularExcess !== null && AnnularExcess !== undefined) {
        if (AnnularExcess < specs.ANNULAR_EXCESS_MIN || AnnularExcess > specs.ANNULAR_EXCESS_MAX) {
          issues.push({
            severity: SEVERITY.WARNING,
            field: 'AnnularExcess',
            message: `Annular excess (${AnnularExcess}%) outside typical range (${specs.ANNULAR_EXCESS_MIN}-${specs.ANNULAR_EXCESS_MAX}%)`
          });
        } else if (AnnularExcess > 30) {
          issues.push({
            severity: SEVERITY.INFO,
            field: 'AnnularExcess',
            message: `High annular excess (${AnnularExcess}%) - typical is ${specs.ANNULAR_EXCESS_TYPICAL}%`
          });
        }
      }

      // Rathole validation
      if (RatholeLength !== null && RatholeLength !== undefined) {
        if (RatholeLength < specs.RATHOLE_MIN || RatholeLength > specs.RATHOLE_MAX) {
          issues.push({
            severity: SEVERITY.WARNING,
            field: 'RatholeLength',
            message: `Rathole length (${RatholeLength} ft) outside typical range (${specs.RATHOLE_MIN}-${specs.RATHOLE_MAX} ft)`
          });
        }
      }
    }

    if (ComponentType === 'Casing' || ComponentType === 'Casing/Liner') {
      const specs = WELLBORE_SPECS.OUTER_CASING;

      if (InnerDiameter < specs.ID_MIN || InnerDiameter > specs.ID_MAX) {
        issues.push({
          severity: SEVERITY.WARNING,
          field: 'InnerDiameter',
          message: `Outer casing ID (${InnerDiameter}") outside typical range (${specs.ID_MIN}" - ${specs.ID_MAX}")`
        });
      }

      // Check if this might be conductor casing
      if (TopMeasuredDepth === 0 && BottomMeasuredDepth <= specs.CONDUCTOR_DEPTH_MAX) {
        if (InnerDiameter < specs.CONDUCTOR_SIZE_MIN) {
          issues.push({
            severity: SEVERITY.INFO,
            field: 'InnerDiameter',
            message: `Conductor casing typically uses larger sizes (${specs.CONDUCTOR_SIZE_MIN}" - ${specs.CONDUCTOR_SIZE_MAX}")`
          });
        }
      }
    }
  }

  return issues;
}

/**
 * Validate across all segments for conflicts and proper telescoping
 */
export function validateAllSegments(segments) {
  const issues = [];

  if (segments.length === 0) {
    return issues;
  }

  // Separate inner and outer geometry
  const innerSegments = segments.filter(s => s.GeometryType === 'InnerGeometry').sort((a, b) => a.TopMeasuredDepth - b.TopMeasuredDepth);
  const outerSegments = segments.filter(s => s.GeometryType === 'OuterGeometry').sort((a, b) => a.TopMeasuredDepth - b.TopMeasuredDepth);

  // 1. Check for depth overlaps within same geometry type
  const checkOverlaps = (segs, type) => {
    for (let i = 0; i < segs.length - 1; i++) {
      const current = segs[i];
      const next = segs[i + 1];

      if (current.BottomMeasuredDepth > next.TopMeasuredDepth) {
        issues.push({
          severity: SEVERITY.ERROR,
          message: `${type} segments overlap: ${current.ComponentType} (${current.TopMeasuredDepth}-${current.BottomMeasuredDepth} ft) and ${next.ComponentType} (${next.TopMeasuredDepth}-${next.BottomMeasuredDepth} ft)`,
          segments: [current.GeometryId, next.GeometryId]
        });
      }
    }
  };

  checkOverlaps(innerSegments, 'Inner geometry');
  checkOverlaps(outerSegments, 'Outer geometry');

  // 2. Check telescoping - each inner string should get smaller with depth
  for (let i = 0; i < innerSegments.length - 1; i++) {
    const current = innerSegments[i];
    const next = innerSegments[i + 1];

    if (next.OuterDiameter >= current.OuterDiameter) {
      issues.push({
        severity: SEVERITY.WARNING,
        message: `Inner geometry not telescoping properly: ${current.ComponentType} (${current.OuterDiameter}" OD) followed by ${next.ComponentType} (${next.OuterDiameter}" OD) - each string should be smaller`,
        segments: [current.GeometryId, next.GeometryId]
      });
    }
  }

  // 3. Check clearance between open hole and inner strings
  outerSegments.forEach(outer => {
    if (outer.ComponentType === 'Open Hole') {
      // Find overlapping inner segments
      const overlappingInner = innerSegments.filter(inner =>
        (inner.TopMeasuredDepth < outer.BottomMeasuredDepth &&
         inner.BottomMeasuredDepth > outer.TopMeasuredDepth)
      );

      overlappingInner.forEach(inner => {
        const clearance = outer.InnerDiameter - inner.OuterDiameter;
        if (clearance < WELLBORE_SPECS.OPEN_HOLE.CLEARANCE_MIN) {
          issues.push({
            severity: SEVERITY.ERROR,
            message: `Insufficient clearance: Open hole (${outer.InnerDiameter}" ID) and ${inner.ComponentType} (${inner.OuterDiameter}" OD) - clearance is ${clearance.toFixed(2)}", minimum is ${WELLBORE_SPECS.OPEN_HOLE.CLEARANCE_MIN}"`,
            segments: [outer.GeometryId, inner.GeometryId]
          });
        } else if (clearance < 1.5) {
          issues.push({
            severity: SEVERITY.WARNING,
            message: `Tight clearance: Open hole (${outer.InnerDiameter}" ID) and ${inner.ComponentType} (${inner.OuterDiameter}" OD) - only ${clearance.toFixed(2)}" clearance`,
            segments: [outer.GeometryId, inner.GeometryId]
          });
        }
      });
    }
  });

  // 4. Check for depth gaps in critical sections
  const checkGaps = (segs, type) => {
    for (let i = 0; i < segs.length - 1; i++) {
      const current = segs[i];
      const next = segs[i + 1];
      const gap = next.TopMeasuredDepth - current.BottomMeasuredDepth;

      if (gap > 100) {
        issues.push({
          severity: SEVERITY.WARNING,
          message: `Large depth gap in ${type}: ${gap.toFixed(0)} ft between ${current.ComponentType} (ends at ${current.BottomMeasuredDepth} ft) and ${next.ComponentType} (starts at ${next.TopMeasuredDepth} ft)`,
          segments: [current.GeometryId, next.GeometryId]
        });
      }
    }
  };

  checkGaps(innerSegments, 'inner geometry');

  // 5. Check that outer geometry exists for inner strings (annulus calculation requirement)
  innerSegments.forEach(inner => {
    const hasOuterCoverage = outerSegments.some(outer =>
      outer.TopMeasuredDepth <= inner.TopMeasuredDepth &&
      outer.BottomMeasuredDepth >= inner.BottomMeasuredDepth
    );

    if (!hasOuterCoverage && inner.ComponentType !== 'Drill Pipe') {
      issues.push({
        severity: SEVERITY.INFO,
        message: `${inner.ComponentType} (${inner.TopMeasuredDepth}-${inner.BottomMeasuredDepth} ft) has no corresponding outer geometry for annulus calculations`,
        segments: [inner.GeometryId]
      });
    }
  });

  return issues;
}

/**
 * Get validation summary statistics
 */
export function getValidationSummary(allIssues) {
  const summary = {
    total: allIssues.length,
    errors: allIssues.filter(i => i.severity === SEVERITY.ERROR).length,
    warnings: allIssues.filter(i => i.severity === SEVERITY.WARNING).length,
    info: allIssues.filter(i => i.severity === SEVERITY.INFO).length,
    canSubmit: true
  };

  summary.canSubmit = summary.errors === 0;

  return summary;
}

/**
 * Suggest common sizes based on component type
 */
export function getSuggestedSizes(componentType, geometryType) {
  if (geometryType === 'InnerGeometry') {
    if (componentType === 'Drill Pipe') {
      return {
        outerDiameters: WELLBORE_SPECS.DRILL_PIPE.COMMON_SIZES,
        label: 'Common drill pipe sizes (OD)'
      };
    } else if (componentType === 'Casing' || componentType === 'Liner') {
      return {
        outerDiameters: WELLBORE_SPECS.CASING.COMMON_SIZES,
        label: 'Common casing sizes (OD)'
      };
    }
  } else if (geometryType === 'OuterGeometry') {
    if (componentType === 'Open Hole') {
      return {
        innerDiameters: WELLBORE_SPECS.OPEN_HOLE.COMMON_SIZES,
        label: 'Common hole sizes (diameter)'
      };
    }
  }

  return null;
}
