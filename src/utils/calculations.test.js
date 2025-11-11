/**
 * Tests for wellbore volume calculations
 * Verifies that manual entry data produces correct volume calculations
 */

import {
  calculateCirculatedVolume,
  calculatePipeCapacity,
  calculateAnnularCapacity,
  calculateInnerVolume,
  calculateAnnulusInOpenHole
} from './calculations.js';

// Test data matching Unified_geometry.json structure
const testData = [
  // Inner Geometry - Drill Pipe
  {
    Id: "test-job-1",
    JobCode: "TEST001",
    JobName: "Test Wellbore",
    WellNumber: "1",
    GeometryId: "geo-1",
    GeometryType: "InnerGeometry",
    ComponentType: "Drill Pipe",
    TopMeasuredDepth: 0,
    TopMeasuredDepthUnit: "ft",
    BottomMeasuredDepth: 12000,
    BottomMeasuredDepthUnit: "ft",
    Length: 12000,
    LengthUnit: "ft",
    InnerDiameter: 4.276,
    InnerDiameterUnit: "in",
    OuterDiameter: 5.0,
    OuterDiameterUnit: "in",
    ShoeTrackLength: null,
    ShoeTrackVolume: null,
    RatholeLength: null,
    AnnularExcess: null,
    AnnularExcessUnit: null,
    ContactFrictionFactor: 0.25
  },
  // Outer Geometry - Casing/Liner
  {
    Id: "test-job-1",
    JobCode: "TEST001",
    JobName: "Test Wellbore",
    WellNumber: "1",
    GeometryId: "geo-2",
    GeometryType: "OuterGeometry",
    ComponentType: "Casing/Liner",
    TopMeasuredDepth: 0,
    TopMeasuredDepthUnit: "ft",
    BottomMeasuredDepth: 12300,
    BottomMeasuredDepthUnit: "ft",
    Length: 12300,
    LengthUnit: "ft",
    InnerDiameter: 8.535,
    InnerDiameterUnit: "in",
    OuterDiameter: null,
    OuterDiameterUnit: null,
    ShoeTrackLength: null,
    ShoeTrackVolume: null,
    RatholeLength: null,
    AnnularExcess: null,
    AnnularExcessUnit: null,
    ContactFrictionFactor: 0.25
  },
  // Outer Geometry - Open Hole
  {
    Id: "test-job-1",
    JobCode: "TEST001",
    JobName: "Test Wellbore",
    WellNumber: "1",
    GeometryId: "geo-3",
    GeometryType: "OuterGeometry",
    ComponentType: "Open Hole",
    TopMeasuredDepth: 12300,
    TopMeasuredDepthUnit: "ft",
    BottomMeasuredDepth: 15521.5,
    BottomMeasuredDepthUnit: "ft",
    Length: 3221.5,
    LengthUnit: "ft",
    InnerDiameter: 8.5,
    InnerDiameterUnit: "in",
    OuterDiameter: null,
    OuterDiameterUnit: null,
    ShoeTrackLength: null,
    ShoeTrackVolume: null,
    RatholeLength: 40,
    AnnularExcess: 15,
    AnnularExcessUnit: "%",
    ContactFrictionFactor: 0.25
  }
];

console.log('=== WELLBORE VOLUME CALCULATION TESTS ===\n');

// Test 1: Basic capacity calculations
console.log('TEST 1: Basic Capacity Calculations');
console.log('------------------------------------');
const pipeCapacity = calculatePipeCapacity(4.276);
console.log(`Pipe capacity (ID=4.276"): ${pipeCapacity.toFixed(6)} bbl/ft`);
console.log(`Expected: ~0.0178 bbl/ft`);
console.log(`Match: ${Math.abs(pipeCapacity - 0.0178) < 0.001 ? '✓' : '✗'}\n`);

const annularCapacity = calculateAnnularCapacity(8.535, 5.0);
console.log(`Annular capacity (OD=8.535", ID=5.0"): ${annularCapacity.toFixed(6)} bbl/ft`);
console.log(`Expected: ~0.0463 bbl/ft`);
console.log(`Match: ${Math.abs(annularCapacity - 0.0463) < 0.001 ? '✓' : '✗'}\n`);

// Test 2: Inner volume calculation
console.log('TEST 2: Inner Volume Calculation');
console.log('---------------------------------');
const innerCalc = calculateInnerVolume(testData[0]);
console.log('Drill Pipe (0-12000 ft, ID=4.276"):');
console.log(`  Capacity: ${innerCalc.capacity.toFixed(6)} bbl/ft`);
console.log(`  Length: ${innerCalc.length} ft`);
console.log(`  Total Volume: ${innerCalc.totalVolume.toFixed(2)} bbl`);
console.log(`  Expected: ~213 bbl`);
console.log(`  Match: ${Math.abs(innerCalc.totalVolume - 213) < 5 ? '✓' : '✗'}\n`);

// Test 3: Open hole with rathole and excess
console.log('TEST 3: Open Hole with Rathole & Excess');
console.log('----------------------------------------');
const openHoleCalc = calculateAnnulusInOpenHole(testData[2], 5.0);
console.log('Open Hole (12300-15521.5 ft, ID=8.5", Pipe OD=5.0"):');
console.log(`  Hole Diameter: ${openHoleCalc.holeDiameter}"`);
console.log(`  Pipe OD: ${openHoleCalc.currentPipeOD}"`);
console.log(`  Base Capacity: ${openHoleCalc.baseCapacity.toFixed(6)} bbl/ft`);
console.log(`  Annular Excess: ${openHoleCalc.annularExcess}%`);
console.log(`  Excess Factor: ${openHoleCalc.excessFactor.toFixed(3)}`);
console.log(`  Effective Capacity: ${openHoleCalc.effectiveCapacity.toFixed(6)} bbl/ft`);
console.log(`  Total Length: ${openHoleCalc.length} ft`);
console.log(`  Rathole: ${openHoleCalc.ratholeLength} ft`);
console.log(`  Effective Length: ${openHoleCalc.effectiveLength} ft`);
console.log(`  Volume: ${openHoleCalc.volume.toFixed(2)} bbl`);
console.log(`  Expected: ~180-200 bbl`);
console.log(`  Match: ${openHoleCalc.volume > 180 && openHoleCalc.volume < 200 ? '✓' : '✗'}\n`);

// Test 4: Full calculation with all segments
console.log('TEST 4: Full Calculation (All Segments)');
console.log('----------------------------------------');
const results = calculateCirculatedVolume(testData);

if (!results) {
  console.log('❌ ERROR: Calculation returned null!\n');
} else {
  console.log('Job Info:');
  console.log(`  Job Code: ${results.jobInfo.jobCode}`);
  console.log(`  Job Name: ${results.jobInfo.jobName}`);
  console.log(`  Well Number: ${results.jobInfo.wellNumber}\n`);

  console.log('Depth Coverage:');
  console.log(`  Inner: ${results.depthCoverage.innerDepthRange.top} - ${results.depthCoverage.innerDepthRange.bottom} ft`);
  console.log(`  Outer: ${results.depthCoverage.outerDepthRange.top} - ${results.depthCoverage.outerDepthRange.bottom} ft\n`);

  console.log('Inner Calculations:');
  results.innerCalculations.forEach((calc, idx) => {
    console.log(`  ${idx + 1}. ${calc.componentType} (${calc.topDepth}-${calc.bottomDepth} ft)`);
    console.log(`     Volume: ${calc.totalVolume.toFixed(2)} bbl`);
  });
  console.log(`  Total Inner Volume: ${results.totalInnerVolume.toFixed(2)} bbl\n`);

  console.log('Outer Calculations:');
  results.outerCalculations.forEach((calc, idx) => {
    console.log(`  ${idx + 1}. ${calc.componentType} (${calc.topDepth}-${calc.bottomDepth} ft)`);
    console.log(`     Inner Component: ${calc.innerComponent || 'N/A'}`);
    console.log(`     Volume: ${calc.volume.toFixed(2)} bbl`);
  });
  console.log(`  Total Outer Volume: ${results.totalOuterVolume.toFixed(2)} bbl\n`);

  console.log('Summary:');
  console.log(`  Total Inner Volume: ${results.totalInnerVolume.toFixed(2)} bbl (${results.innerPercentage.toFixed(1)}%)`);
  console.log(`  Total Outer Volume: ${results.totalOuterVolume.toFixed(2)} bbl (${results.outerPercentage.toFixed(1)}%)`);
  console.log(`  Total Circulated Volume: ${results.totalCirculatedVolume.toFixed(2)} bbl\n`);

  // Validation checks
  console.log('Validation Checks:');
  const hasInner = results.innerCalculations.length > 0;
  const hasOuter = results.outerCalculations.length > 0;
  const totalPositive = results.totalCirculatedVolume > 0;
  const percentagesAdd = Math.abs((results.innerPercentage + results.outerPercentage) - 100) < 0.1;

  console.log(`  ✓ Has inner calculations: ${hasInner ? 'PASS' : 'FAIL'}`);
  console.log(`  ✓ Has outer calculations: ${hasOuter ? 'PASS' : 'FAIL'}`);
  console.log(`  ✓ Total volume > 0: ${totalPositive ? 'PASS' : 'FAIL'}`);
  console.log(`  ✓ Percentages add to 100%: ${percentagesAdd ? 'PASS' : 'FAIL'}`);

  const allPassed = hasInner && hasOuter && totalPositive && percentagesAdd;
  console.log(`\n${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}\n`);
}

// Test 5: Missing inner geometry (should fail gracefully)
console.log('TEST 5: Missing Inner Geometry (Error Case)');
console.log('--------------------------------------------');
const onlyOuterData = testData.filter(s => s.GeometryType === 'OuterGeometry');
const badResults = calculateCirculatedVolume(onlyOuterData);

if (badResults && badResults.outerCalculations.length === 0) {
  console.log('✓ Correctly handled missing inner geometry\n');
} else if (badResults && badResults.outerCalculations.length > 0) {
  console.log('⚠️  WARNING: Outer calculations attempted without inner geometry\n');
} else {
  console.log('✓ Returned null or empty results as expected\n');
}

console.log('=== TEST SUITE COMPLETE ===');
