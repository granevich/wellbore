# Negative Volume Prevention Fix

## Problem

Users were experiencing negative volume values in wellbore calculations. This occurred when:

1. **Shoe track length exceeds casing segment length** - For example, a 100 ft casing segment with 150 ft shoe track would result in -50 ft of pipe length, causing negative pipe volume
2. **Rathole length exceeds open hole segment length** - For example, a 100 ft open hole segment with 150 ft rathole would result in -50 ft effective length, causing negative annular volume

## Root Cause

The calculation functions did not validate that optional parameters (shoe track length, rathole length) were within valid ranges relative to the segment length. This allowed mathematically invalid configurations to produce negative volumes:

### Shoe Track Issue (Inner Geometry - Casing)
```javascript
// Before fix:
length = segment.Length - segment.ShoeTrackLength;
// If ShoeTrackLength > Length, this produces negative length
```

### Rathole Issue (Outer Geometry - Open Hole)
```javascript
// Before fix:
effectiveLength = segment.Length - segment.RatholeLength;
// If RatholeLength > Length, this produces negative effectiveLength
```

## Solution

Implemented **two-layer validation** to prevent negative volumes:

### 1. Front-End Validation (ManualDataEntry.jsx)

Added real-time validation in the form to prevent users from submitting invalid data:

```javascript
// In validateSegmentForm() function:

// Critical validation: shoe track length cannot exceed segment length
if (geometryType === 'InnerGeometry' && componentType === 'Casing') {
  if (shoeTrackLength && length && shoeTrackLength > length) {
    newErrors.shoeTrackLength = `Shoe track length (${shoeTrackLength} ft) cannot exceed segment length (${length} ft) - this would cause negative volume`;
  }
}

// Critical validation: rathole length cannot exceed segment length
if (geometryType === 'OuterGeometry' && componentType === 'Open Hole') {
  if (ratholeLength && length && ratholeLength > length) {
    newErrors.ratholeLength = `Rathole length (${ratholeLength} ft) cannot exceed segment length (${length} ft) - this would cause negative volume`;
  }
}
```

**UI Changes:**
- Fields display `p-invalid` class (red border) when validation fails
- Error messages appear below the invalid fields in red text
- Add/Update button is disabled until validation passes

### 2. Back-End Protection (calculations.js)

Added defensive checks in calculation functions to handle edge cases and imported data:

#### Shoe Track Protection (calculateInnerVolume)
```javascript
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
}

// Validation check for final volume
if (totalVolume < 0) {
  console.error(`❌ ERROR: Negative inner volume calculated for ${segment.ComponentType}`);
  console.error('  Capacity:', capacity, 'bbl/ft');
  console.error('  Length:', length, 'ft');
  // ... detailed logging
}
```

#### Rathole Protection (calculateAnnulusInOpenHole)
```javascript
if (segment.RatholeLength != null) {
  effectiveLength = segment.Length - segment.RatholeLength;

  // Check for negative effective length
  if (effectiveLength < 0) {
    console.error(`❌ ERROR: Rathole length (${segment.RatholeLength} ft) exceeds segment length (${segment.Length} ft) for ${segment.ComponentType}`);
    console.error('  Segment:', segment);
    effectiveLength = 0; // Prevent negative volume
  }
}

// Validation check for final volume
if (volume < 0) {
  console.error(`❌ ERROR: Negative outer volume calculated for ${segment.ComponentType}`);
  console.error('  Base Capacity:', baseCapacity, 'bbl/ft');
  // ... detailed logging
}
```

## Test Coverage

Created comprehensive test suite in `negativeVolume.test.js`:

### Test 1: Shoe Track Exceeds Segment Length
- **Setup**: 100 ft casing segment with 150 ft shoe track
- **Expected**: No negative volume (length set to 0)
- **Result**: ✓ PASS - Total volume: 10.61 bbl (shoe track only)

### Test 2: Valid Shoe Track Length
- **Setup**: 100 ft casing segment with 50 ft shoe track
- **Expected**: Correct calculation
- **Result**: ✓ PASS - Total volume: 7.08 bbl (3.54 pipe + 3.54 shoe track)

### Test 3: Rathole Exceeds Open Hole Length
- **Setup**: 100 ft open hole segment with 150 ft rathole
- **Expected**: No negative volume (effective length set to 0)
- **Result**: ✓ PASS - Volume: 0.00 bbl

## Before vs After

### Before Fix
```
Open Hole segment: 1000-1100 ft (100 ft total)
Rathole length: 150 ft
Effective Length: -50 ft
Volume: -2.30 bbl ❌
```

### After Fix
```
Open Hole segment: 1000-1100 ft (100 ft total)
Rathole length: 150 ft
❌ ERROR: Rathole length (150 ft) exceeds segment length (100 ft) for Open Hole
Effective Length: 0 ft
Volume: 0.00 bbl ✓
```

## Files Modified

1. **src/components/ManualDataEntry.jsx** (lines 135-170)
   - Added validation in `validateSegmentForm()` function
   - Added error display for shoe track field (lines 828-830)
   - Added error display for rathole field (lines 888-890)

2. **src/utils/calculations.js**
   - Added shoe track validation in `calculateInnerVolume()` (lines 46-72)
   - Added rathole validation in `calculateAnnulusInOpenHole()` (lines 140-159)

3. **src/utils/negativeVolume.test.js** (new file)
   - Comprehensive test suite for negative volume prevention

## Benefits

1. **User Experience**: Clear, immediate feedback prevents invalid data entry
2. **Data Integrity**: Both front-end and back-end validation ensure no negative volumes reach calculations
3. **Debugging**: Detailed console error messages help identify problematic segments in imported data
4. **Backward Compatibility**: Existing valid data continues to work correctly
5. **Graceful Degradation**: Invalid imported data is handled gracefully (length set to 0) rather than producing negative volumes

## Usage Notes

### For Users
- When entering manual data, ensure shoe track length is less than casing segment length
- Ensure rathole length is less than open hole segment length
- The form will display error messages if these conditions are violated
- The Add/Update button will be disabled until validation passes

### For Developers
- All negative volume errors are logged to console with detailed information
- Check browser console if unexpected volumes appear
- Test data should always have shoe track ≤ segment length and rathole ≤ segment length
- The calculation functions now return 0 volume instead of negative values for invalid configurations

## Related Documentation

- [Manual Entry Validation](./MANUAL_ENTRY_VALIDATION.md) - Complete validation rules
- [UI Improvements](./UI_IMPROVEMENTS_MANUAL_ENTRY.md) - Form design and layout
