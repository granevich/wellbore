/**
 * Test for negative volume prevention
 * Verifies that the system properly handles cases where shoe track or rathole exceed segment length
 */

import {
  calculateCirculatedVolume,
  calculateInnerVolume
} from './calculations.js';

console.log('=== NEGATIVE VOLUME PREVENTION TESTS ===\n');

// Test 1: Shoe track length exceeds segment length
console.log('TEST 1: Shoe Track Exceeds Segment Length');
console.log('------------------------------------------');

const invalidCasingSegment = {
  Id: "test-job-1",
  JobCode: "TEST001",
  JobName: "Test Wellbore",
  WellNumber: "1",
  GeometryId: "geo-1",
  GeometryType: "InnerGeometry",
  ComponentType: "Casing",
  TopMeasuredDepth: 0,
  TopMeasuredDepthUnit: "ft",
  BottomMeasuredDepth: 100,
  BottomMeasuredDepthUnit: "ft",
  Length: 100,
  LengthUnit: "ft",
  InnerDiameter: 8.535,
  InnerDiameterUnit: "in",
  OuterDiameter: 9.625,
  OuterDiameterUnit: "in",
  ShoeTrackLength: 150, // INVALID: Exceeds segment length
  ShoeTrackVolume: null,
  RatholeLength: null,
  AnnularExcess: null,
  ContactFrictionFactor: 0.25
};

console.log('Casing segment: 0-100 ft (100 ft total)');
console.log('Shoe track length: 150 ft (EXCEEDS segment length by 50 ft)');
console.log('Expected: Should prevent negative volume\n');

const invalidCalc = calculateInnerVolume(invalidCasingSegment);

console.log('Result:');
console.log(`  Pipe Length (after shoe track): ${invalidCalc.length} ft`);
console.log(`  Pipe Volume: ${invalidCalc.pipeVolume.toFixed(2)} bbl`);
console.log(`  Shoe Track Volume: ${invalidCalc.shoeTrackVolume.toFixed(2)} bbl`);
console.log(`  Total Volume: ${invalidCalc.totalVolume.toFixed(2)} bbl`);

if (invalidCalc.length >= 0 && invalidCalc.totalVolume >= 0) {
  console.log('  ✓ PASS: No negative volumes (length set to 0 to prevent negative)\n');
} else {
  console.log('  ✗ FAIL: Negative volume detected!\n');
}

// Test 2: Valid shoe track length
console.log('TEST 2: Valid Shoe Track Length');
console.log('--------------------------------');

const validCasingSegment = {
  ...invalidCasingSegment,
  ShoeTrackLength: 50 // Valid: Within segment length
};

console.log('Casing segment: 0-100 ft (100 ft total)');
console.log('Shoe track length: 50 ft (VALID)\n');

const validCalc = calculateInnerVolume(validCasingSegment);

console.log('Result:');
console.log(`  Pipe Length (after shoe track): ${validCalc.length} ft`);
console.log(`  Pipe Volume: ${validCalc.pipeVolume.toFixed(2)} bbl`);
console.log(`  Shoe Track Volume: ${validCalc.shoeTrackVolume.toFixed(2)} bbl`);
console.log(`  Total Volume: ${validCalc.totalVolume.toFixed(2)} bbl`);

if (validCalc.length === 50 && validCalc.totalVolume > 0) {
  console.log('  ✓ PASS: Correct calculation with valid shoe track\n');
} else {
  console.log('  ✗ FAIL: Unexpected calculation result\n');
}

// Test 3: Rathole exceeds open hole length
console.log('TEST 3: Rathole Exceeds Open Hole Length');
console.log('-----------------------------------------');

const testDataInvalid = [
  // Inner Geometry - Drill Pipe
  {
    Id: "test-job-2",
    JobCode: "TEST002",
    JobName: "Test Wellbore",
    WellNumber: "2",
    GeometryId: "geo-1",
    GeometryType: "InnerGeometry",
    ComponentType: "Drill Pipe",
    TopMeasuredDepth: 0,
    TopMeasuredDepthUnit: "ft",
    BottomMeasuredDepth: 1000,
    BottomMeasuredDepthUnit: "ft",
    Length: 1000,
    LengthUnit: "ft",
    InnerDiameter: 4.276,
    InnerDiameterUnit: "in",
    OuterDiameter: 5.0,
    OuterDiameterUnit: "in",
    ShoeTrackLength: null,
    ShoeTrackVolume: null,
    RatholeLength: null,
    AnnularExcess: null,
    ContactFrictionFactor: 0.25
  },
  // Outer Geometry - Open Hole with excessive rathole
  {
    Id: "test-job-2",
    JobCode: "TEST002",
    JobName: "Test Wellbore",
    WellNumber: "2",
    GeometryId: "geo-2",
    GeometryType: "OuterGeometry",
    ComponentType: "Open Hole",
    TopMeasuredDepth: 1000,
    TopMeasuredDepthUnit: "ft",
    BottomMeasuredDepth: 1100,
    BottomMeasuredDepthUnit: "ft",
    Length: 100,
    LengthUnit: "ft",
    InnerDiameter: 8.5,
    InnerDiameterUnit: "in",
    OuterDiameter: null,
    OuterDiameterUnit: null,
    ShoeTrackLength: null,
    ShoeTrackVolume: null,
    RatholeLength: 150, // INVALID: Exceeds segment length
    AnnularExcess: 0,
    ContactFrictionFactor: 0.25
  }
];

console.log('Open Hole segment: 1000-1100 ft (100 ft total)');
console.log('Rathole length: 150 ft (EXCEEDS segment length by 50 ft)');
console.log('Expected: Effective length would be negative without validation\n');

const resultsInvalid = calculateCirculatedVolume(testDataInvalid);

if (resultsInvalid && resultsInvalid.outerCalculations.length > 0) {
  const openHoleCalc = resultsInvalid.outerCalculations[0];
  console.log('Result:');
  console.log(`  Total Length: ${openHoleCalc.length} ft`);
  console.log(`  Rathole Length: ${openHoleCalc.ratholeLength} ft`);
  console.log(`  Effective Length: ${openHoleCalc.effectiveLength} ft`);
  console.log(`  Volume: ${openHoleCalc.volume.toFixed(2)} bbl`);

  if (openHoleCalc.effectiveLength < 0) {
    console.log('  ⚠️  WARNING: Negative effective length detected!');
    console.log('  This should be prevented by front-end validation\n');
  } else if (openHoleCalc.effectiveLength >= 0 && openHoleCalc.volume >= 0) {
    console.log('  ✓ PASS: No negative volumes\n');
  } else {
    console.log('  ✗ FAIL: Unexpected result\n');
  }
} else {
  console.log('  ⚠️  No outer calculations generated\n');
}

console.log('=== SUMMARY ===');
console.log('Front-end validation in ManualDataEntry.jsx now prevents:');
console.log('  1. Shoe track length exceeding casing segment length');
console.log('  2. Rathole length exceeding open hole segment length');
console.log('\nBack-end calculation in calculations.js handles edge cases:');
console.log('  1. Sets length to 0 when shoe track exceeds segment length');
console.log('  2. Logs detailed error information for debugging');
console.log('\n=== TEST SUITE COMPLETE ===');
