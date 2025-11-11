/**
 * End-to-End Tests for Manual Data Entry
 * Tests the complete workflow from data entry to calculation results
 */

import { calculateCirculatedVolume } from './calculations.js';
import {
  validateSegmentDimensions,
  validateAllSegments,
  getValidationSummary,
  SEVERITY
} from './wellboreValidation.js';

console.log('=== MANUAL DATA ENTRY E2E TESTS ===\n');

let testsPassed = 0;
let testsFailed = 0;

function runTest(testName, testFn) {
  try {
    console.log(`\n▶ TEST: ${testName}`);
    console.log('─'.repeat(60));
    testFn();
    console.log('✅ PASSED\n');
    testsPassed++;
  } catch (error) {
    console.log(`❌ FAILED: ${error.message}\n`);
    console.error(error.stack);
    testsFailed++;
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertApproxEqual(actual, expected, tolerance, message) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`${message}: expected ${expected}, got ${actual}, diff ${Math.abs(actual - expected)}`);
  }
}

// E2E Test 1: Complete Wellbore Entry (Drill Pipe + Casing + Open Hole)
runTest('E2E-1: Complete Wellbore Entry with All Geometry Types', () => {
  console.log('Simulating user entering a complete wellbore configuration...\n');

  const manualSegments = [];

  // Step 1: User enters Inner Geometry - Drill Pipe
  console.log('Step 1: Adding Drill Pipe (Inner Geometry)');
  const drillPipe = {
    Id: 'manual-job-1',
    JobCode: 'MANUAL001',
    JobName: 'Manual Test Well',
    WellNumber: '42',
    GeometryId: 'geo-manual-1',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Drill Pipe',
    TopMeasuredDepth: 0,
    BottomMeasuredDepth: 10000,
    Length: 10000,
    InnerDiameter: 4.276,
    OuterDiameter: 5.0,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    ShoeTrackLength: null,
    ShoeTrackVolume: null,
    RatholeLength: null,
    AnnularExcess: null,
    AnnularExcessUnit: null,
    ContactFrictionFactor: 0.25
  };

  // Validate drill pipe
  const drillPipeValidation = validateSegmentDimensions(drillPipe);
  console.log(`  Validation: ${drillPipeValidation.length} issue(s)`);
  const drillPipeErrors = drillPipeValidation.filter(v => v.severity === SEVERITY.ERROR);
  assert(drillPipeErrors.length === 0, 'Drill pipe should have no errors');
  manualSegments.push(drillPipe);

  // Step 2: User enters Inner Geometry - Casing with Shoe Track
  console.log('\nStep 2: Adding Casing with Shoe Track (Inner Geometry)');
  const casing = {
    Id: 'manual-job-1',
    JobCode: 'MANUAL001',
    JobName: 'Manual Test Well',
    WellNumber: '42',
    GeometryId: 'geo-manual-2',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Casing',
    TopMeasuredDepth: 10000,
    BottomMeasuredDepth: 12000,
    Length: 2000,
    InnerDiameter: 6.5,
    OuterDiameter: 7.0,
    ShoeTrackLength: 50,
    ShoeTrackVolume: 2.5,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    RatholeLength: null,
    AnnularExcess: null,
    AnnularExcessUnit: null,
    ContactFrictionFactor: 0.25
  };

  const casingValidation = validateSegmentDimensions(casing);
  console.log(`  Validation: ${casingValidation.length} issue(s)`);
  manualSegments.push(casing);

  // Step 3: User enters Outer Geometry - Casing Annulus
  console.log('\nStep 3: Adding Casing Annulus (Outer Geometry)');
  const casingAnnulus = {
    Id: 'manual-job-1',
    JobCode: 'MANUAL001',
    JobName: 'Manual Test Well',
    WellNumber: '42',
    GeometryId: 'geo-manual-3',
    GeometryType: 'OuterGeometry',
    ComponentType: 'Casing',
    TopMeasuredDepth: 0,
    BottomMeasuredDepth: 10000,
    Length: 10000,
    InnerDiameter: 8.5,
    OuterDiameter: null,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: null,
    ShoeTrackLength: null,
    ShoeTrackVolume: null,
    RatholeLength: null,
    AnnularExcess: null,
    AnnularExcessUnit: null,
    ContactFrictionFactor: 0.25
  };

  manualSegments.push(casingAnnulus);

  // Step 4: User enters Outer Geometry - Open Hole with Rathole and Excess
  console.log('\nStep 4: Adding Open Hole with Rathole & Excess (Outer Geometry)');
  const openHole = {
    Id: 'manual-job-1',
    JobCode: 'MANUAL001',
    JobName: 'Manual Test Well',
    WellNumber: '42',
    GeometryId: 'geo-manual-4',
    GeometryType: 'OuterGeometry',
    ComponentType: 'Open Hole',
    TopMeasuredDepth: 10000,
    BottomMeasuredDepth: 14000,
    Length: 4000,
    InnerDiameter: 9.875,
    OuterDiameter: null,
    RatholeLength: 30,
    AnnularExcess: 20,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: null,
    AnnularExcessUnit: '%',
    ShoeTrackLength: null,
    ShoeTrackVolume: null,
    ContactFrictionFactor: 0.25
  };

  manualSegments.push(openHole);

  // Step 5: Run cross-segment validation
  console.log('\nStep 5: Running cross-segment validation');
  const crossValidation = validateAllSegments(manualSegments);
  console.log(`  Cross-validation: ${crossValidation.length} issue(s)`);

  const allValidationIssues = [...crossValidation];
  manualSegments.forEach(seg => {
    allValidationIssues.push(...validateSegmentDimensions(seg));
  });

  const summary = getValidationSummary(allValidationIssues);
  console.log(`  Errors: ${summary.errors}, Warnings: ${summary.warnings}, Info: ${summary.info}`);
  assert(summary.canSubmit, 'Should be able to submit (no critical errors)');

  // Step 6: Calculate volumes
  console.log('\nStep 6: Calculating volumes');
  const results = calculateCirculatedVolume(manualSegments);

  assert(results !== null, 'Results should not be null');
  assert(results.innerCalculations.length === 2, 'Should have 2 inner calculations');
  assert(results.outerCalculations.length >= 2, 'Should have at least 2 outer calculations');
  assert(results.totalCirculatedVolume > 0, 'Total volume should be positive');

  console.log(`  Inner Volume: ${results.totalInnerVolume.toFixed(2)} bbl`);
  console.log(`  Outer Volume: ${results.totalOuterVolume.toFixed(2)} bbl`);
  console.log(`  Total Volume: ${results.totalCirculatedVolume.toFixed(2)} bbl`);

  // Verify shoe track is included
  const casingCalc = results.innerCalculations.find(c => c.componentType === 'Casing');
  assert(casingCalc !== undefined, 'Should have casing calculation');
  assert(casingCalc.shoeTrackVolume === 2.5, 'Shoe track volume should be 2.5 bbl');

  // Verify open hole calculation includes rathole and excess
  const openHoleCalc = results.outerCalculations.find(c => c.componentType === 'Open Hole');
  assert(openHoleCalc !== undefined, 'Should have open hole calculation');
  assert(openHoleCalc.ratholeLength === 30, 'Rathole should be 30 ft');
  assert(openHoleCalc.annularExcess === 20, 'Annular excess should be 20%');
  assert(openHoleCalc.excessFactor === 1.20, 'Excess factor should be 1.20');

  console.log('\n  ✓ All segments entered successfully');
  console.log('  ✓ Validation passed');
  console.log('  ✓ Calculations completed');
  console.log('  ✓ Special features (shoe track, rathole, excess) handled correctly');
});

// E2E Test 2: Validation Errors Prevent Submission
runTest('E2E-2: Validation Errors Prevent Invalid Submission', () => {
  console.log('Testing validation error handling...\n');

  const invalidSegments = [];

  // Invalid segment: Bottom depth less than top depth
  console.log('Step 1: Creating invalid segment (bottom < top)');
  const invalidDepth = {
    Id: 'invalid-1',
    JobCode: 'INVALID001',
    JobName: 'Invalid Test',
    WellNumber: '99',
    GeometryId: 'geo-invalid-1',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Drill Pipe',
    TopMeasuredDepth: 5000,
    BottomMeasuredDepth: 4000, // Invalid: less than top
    Length: -1000,
    InnerDiameter: 4.5,
    OuterDiameter: 5.0,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    ContactFrictionFactor: 0.25
  };

  const validation = validateSegmentDimensions(invalidDepth);
  const errors = validation.filter(v => v.severity === SEVERITY.ERROR);
  console.log(`  Found ${errors.length} error(s)`);
  assert(errors.length > 0, 'Should detect depth error');

  invalidSegments.push(invalidDepth);

  const summary = getValidationSummary(validation);
  console.log(`  Can submit: ${summary.canSubmit}`);
  assert(!summary.canSubmit, 'Should NOT be able to submit with errors');

  console.log('\n  ✓ Invalid data correctly rejected');
});

// E2E Test 3: Overlapping Segments Detection
runTest('E2E-3: Overlapping Segments Detection', () => {
  console.log('Testing overlapping segments detection...\n');

  const overlappingSegments = [];

  console.log('Step 1: Adding first drill pipe segment (0-10000 ft)');
  overlappingSegments.push({
    Id: 'overlap-1',
    JobCode: 'OVERLAP001',
    JobName: 'Overlap Test',
    WellNumber: '1',
    GeometryId: 'geo-overlap-1',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Drill Pipe',
    TopMeasuredDepth: 0,
    BottomMeasuredDepth: 10000,
    Length: 10000,
    InnerDiameter: 4.5,
    OuterDiameter: 5.0,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    ContactFrictionFactor: 0.25
  });

  console.log('Step 2: Adding overlapping casing segment (8000-12000 ft)');
  overlappingSegments.push({
    Id: 'overlap-1',
    JobCode: 'OVERLAP001',
    JobName: 'Overlap Test',
    WellNumber: '1',
    GeometryId: 'geo-overlap-2',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Casing',
    TopMeasuredDepth: 8000, // Overlaps with drill pipe!
    BottomMeasuredDepth: 12000,
    Length: 4000,
    InnerDiameter: 6.5,
    OuterDiameter: 7.0,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    ContactFrictionFactor: 0.25
  });

  console.log('\nStep 3: Running overlap detection');
  const validation = validateAllSegments(overlappingSegments);
  const overlapErrors = validation.filter(v =>
    v.message.toLowerCase().includes('overlap')
  );

  console.log(`  Found ${overlapErrors.length} overlap error(s)`);
  overlapErrors.forEach(err => {
    console.log(`    - ${err.message}`);
  });

  assert(overlapErrors.length > 0, 'Should detect overlap');

  console.log('\n  ✓ Overlap correctly detected');
});

// E2E Test 4: Non-Telescoping Warning
runTest('E2E-4: Non-Telescoping Casing Warning', () => {
  console.log('Testing non-telescoping casing detection...\n');

  const nonTelescopingSegments = [];

  console.log('Step 1: Adding smaller casing first (OD 9.625")');
  nonTelescopingSegments.push({
    Id: 'telescope-1',
    JobCode: 'TELESCOPE001',
    JobName: 'Telescope Test',
    WellNumber: '1',
    GeometryId: 'geo-telescope-1',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Casing',
    TopMeasuredDepth: 0,
    BottomMeasuredDepth: 5000,
    Length: 5000,
    InnerDiameter: 8.5,
    OuterDiameter: 9.625,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    ContactFrictionFactor: 0.25
  });

  console.log('Step 2: Adding LARGER casing below (OD 13.375") - WRONG!');
  nonTelescopingSegments.push({
    Id: 'telescope-1',
    JobCode: 'TELESCOPE001',
    JobName: 'Telescope Test',
    WellNumber: '1',
    GeometryId: 'geo-telescope-2',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Casing',
    TopMeasuredDepth: 5000,
    BottomMeasuredDepth: 10000,
    Length: 5000,
    InnerDiameter: 12.5,
    OuterDiameter: 13.375, // LARGER - should be flagged as non-telescoping!
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    ContactFrictionFactor: 0.25
  });

  console.log('\nStep 3: Checking for telescoping warning');
  const validation = validateAllSegments(nonTelescopingSegments);
  const telescopingWarnings = validation.filter(v =>
    v.message.toLowerCase().includes('telescoping')
  );

  console.log(`  Found ${telescopingWarnings.length} telescoping warning(s)`);
  telescopingWarnings.forEach(w => {
    console.log(`    - ${w.message}`);
  });

  assert(telescopingWarnings.length > 0, 'Should detect non-telescoping');

  console.log('\n  ✓ Non-telescoping correctly detected');
});

// E2E Test 5: Insufficient Clearance Warning
runTest('E2E-5: Insufficient Clearance Detection', () => {
  console.log('Testing clearance validation...\n');

  const clearanceSegments = [];

  console.log('Step 1: Adding casing with 7.5" OD');
  clearanceSegments.push({
    Id: 'clearance-1',
    JobCode: 'CLEARANCE001',
    JobName: 'Clearance Test',
    WellNumber: '1',
    GeometryId: 'geo-clearance-1',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Casing',
    TopMeasuredDepth: 0,
    BottomMeasuredDepth: 10000,
    Length: 10000,
    InnerDiameter: 6.5,
    OuterDiameter: 7.5,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    ContactFrictionFactor: 0.25
  });

  console.log('Step 2: Adding open hole with 8.0" diameter (tight clearance)');
  clearanceSegments.push({
    Id: 'clearance-1',
    JobCode: 'CLEARANCE001',
    JobName: 'Clearance Test',
    WellNumber: '1',
    GeometryId: 'geo-clearance-2',
    GeometryType: 'OuterGeometry',
    ComponentType: 'Open Hole',
    TopMeasuredDepth: 0,
    BottomMeasuredDepth: 10000,
    Length: 10000,
    InnerDiameter: 8.0, // Only 0.5" clearance!
    OuterDiameter: null,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    ContactFrictionFactor: 0.25
  });

  console.log('\nStep 3: Checking clearance');
  const validation = validateAllSegments(clearanceSegments);
  const clearanceWarnings = validation.filter(v =>
    v.message.toLowerCase().includes('clearance')
  );

  console.log(`  Found ${clearanceWarnings.length} clearance warning(s)`);
  clearanceWarnings.forEach(w => {
    console.log(`    - ${w.message}`);
  });

  assert(clearanceWarnings.length > 0, 'Should detect tight clearance');

  console.log('\n  ✓ Tight clearance correctly detected');
});

// E2E Test 6: Complete Workflow with Default Values
runTest('E2E-6: Default Values Applied to Multiple Segments', () => {
  console.log('Testing default values feature...\n');

  const defaultShoeTrackLength = 45;
  const defaultShoeTrackVolume = 2.0;
  const defaultRatholeLength = 25;

  console.log(`Default values set:`);
  console.log(`  Shoe Track Length: ${defaultShoeTrackLength} ft`);
  console.log(`  Shoe Track Volume: ${defaultShoeTrackVolume} bbl`);
  console.log(`  Rathole Length: ${defaultRatholeLength} ft\n`);

  const segments = [];

  // Add casing with defaults
  console.log('Step 1: Adding Casing (should use default shoe track)');
  segments.push({
    Id: 'default-1',
    JobCode: 'DEFAULT001',
    JobName: 'Default Values Test',
    WellNumber: '1',
    GeometryId: 'geo-default-1',
    GeometryType: 'InnerGeometry',
    ComponentType: 'Casing',
    TopMeasuredDepth: 0,
    BottomMeasuredDepth: 5000,
    Length: 5000,
    InnerDiameter: 6.5,
    OuterDiameter: 7.0,
    ShoeTrackLength: defaultShoeTrackLength,
    ShoeTrackVolume: defaultShoeTrackVolume,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    OuterDiameterUnit: 'in',
    ContactFrictionFactor: 0.25
  });

  // Add open hole with defaults
  console.log('Step 2: Adding Open Hole (should use default rathole)');
  segments.push({
    Id: 'default-1',
    JobCode: 'DEFAULT001',
    JobName: 'Default Values Test',
    WellNumber: '1',
    GeometryId: 'geo-default-2',
    GeometryType: 'OuterGeometry',
    ComponentType: 'Open Hole',
    TopMeasuredDepth: 5000,
    BottomMeasuredDepth: 10000,
    Length: 5000,
    InnerDiameter: 8.5,
    RatholeLength: defaultRatholeLength,
    AnnularExcess: 10,
    TopMeasuredDepthUnit: 'ft',
    BottomMeasuredDepthUnit: 'ft',
    LengthUnit: 'ft',
    InnerDiameterUnit: 'in',
    AnnularExcessUnit: '%',
    ContactFrictionFactor: 0.25
  });

  console.log('\nStep 3: Calculating with default values');
  const results = calculateCirculatedVolume(segments);

  const casingCalc = results.innerCalculations.find(c => c.componentType === 'Casing');
  assert(casingCalc.shoeTrackLength === defaultShoeTrackLength, 'Should use default shoe track length');
  assert(casingCalc.shoeTrackVolume === defaultShoeTrackVolume, 'Should use default shoe track volume');

  const openHoleCalc = results.outerCalculations.find(c => c.componentType === 'Open Hole');
  assert(openHoleCalc.ratholeLength === defaultRatholeLength, 'Should use default rathole length');

  console.log('\n  ✓ Default values correctly applied');
});

// Summary
console.log('\n' + '='.repeat(60));
console.log('E2E TEST SUMMARY');
console.log('='.repeat(60));
console.log(`✅ Passed: ${testsPassed}`);
console.log(`❌ Failed: ${testsFailed}`);
console.log(`📊 Total:  ${testsPassed + testsFailed}`);

if (testsFailed === 0) {
  console.log('\n🎉 ALL E2E TESTS PASSED! Manual data entry is working correctly.\n');
  process.exit(0);
} else {
  console.log('\n⚠️  SOME TESTS FAILED. Please review the errors above.\n');
  process.exit(1);
}
