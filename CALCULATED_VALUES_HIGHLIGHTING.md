# Calculated Values Highlighting

## Overview
Added visual indicators to distinguish calculated values from raw input data throughout the Step-by-Step Calculation component.

## Visual Indicators

### 1. **Raw Data Values** (Gray Badges)
Input values from the geometry data are displayed with gray badges:

```
Component: Drill Pipe (from data)
Inner String: Liner (from data)
Depth: 0 - 12000 ft (from data)
```

**Styling:**
- Gray background (`bg-gray-100`)
- Gray border (`border-gray-300`)
- Small gray text label `(from data)`

### 2. **Calculated Values** (Purple Badges)
All computed values are highlighted with purple badges and backgrounds:

#### Small Calculated Values
```
Result: 🧮 Calculated
0.0047 bbl/ft
```

**Styling:**
- Purple badge (`bg-purple-100 text-purple-800`)
- Purple background on value (`bg-purple-50`)
- Purple border (`border-2 border-purple-200`)
- Calculator emoji (🧮)

#### Segment Totals
```
Segment Total Volume: 🧮 CALCULATED VALUE
56.4 bbl
```

**Styling:**
- Bold purple badge (`bg-purple-600 text-white`)
- Purple background (`bg-purple-50`)
- Thick purple border (`border-4 border-purple-300`)
- Shadow effect (`shadow-lg`)

#### Final Total
```
Total Circulated Volume 🧮 FINAL CALCULATED VALUE
91.2 bbl
```

**Styling:**
- Animated pulsing badge (`animate-pulse`)
- Purple border on container (`border-4 border-purple-400`)
- White semi-transparent background
- Extra large text (`text-5xl`)

## Implementation Details

### Color Scheme
- **Purple**: Indicates calculated/computed values
  - Light purple (`purple-50`, `purple-100`): Backgrounds
  - Medium purple (`purple-200`, `purple-300`): Borders
  - Dark purple (`purple-600`, `purple-800`): Text and badges
  
- **Gray**: Indicates raw input data
  - Light gray (`gray-100`): Backgrounds
  - Medium gray (`gray-300`): Borders
  - Dark gray (`gray-500`): Text labels

### Badge Types

1. **Small Badge** - For individual calculation results
   ```jsx
   <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
     🧮 Calculated
   </span>
   ```

2. **Medium Badge** - For segment totals
   ```jsx
   <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-purple-600 text-white shadow-lg">
     🧮 CALCULATED VALUE
   </span>
   ```

3. **Large Animated Badge** - For final total
   ```jsx
   <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-purple-600 text-white shadow-lg animate-pulse">
     🧮 FINAL CALCULATED VALUE
   </span>
   ```

## Visual Hierarchy

### Level 1: Step Results
- Small purple badge
- Light purple background
- Thin border
- Regular text size

### Level 2: Segment Totals
- Medium purple badge
- Light purple background
- Thick border
- Large text size
- Shadow effect

### Level 3: Final Total
- Large animated badge
- Gradient background with purple border
- Extra large text
- Pulsing animation
- Maximum emphasis

## User Benefits

1. **Clear Distinction**: Immediately see which values are from input data vs. calculated
2. **Visual Hierarchy**: More important calculated values have stronger visual emphasis
3. **Professional Appearance**: Consistent color scheme and styling
4. **Accessibility**: Multiple visual cues (color, borders, badges, icons)
5. **Educational**: Users understand the calculation flow from data to results

## Examples

### Inner Geometry Step
```
Component: Drill Pipe (from data)
Depth: 0 - 12000 ft (from data)

Step 1: Calculate Capacity
Result: 🧮 Calculated
0.0047 bbl/ft [purple background]

Step 2: Determine Length
Result: 🧮 Calculated
12000 ft [purple background]

Step 3: Calculate Volume
Result: 🧮 Calculated
56.4 bbl [purple background]

Segment Total Volume: 🧮 CALCULATED VALUE
56.4 bbl [bold purple, thick border, shadow]
```

### Outer Geometry Step with Excess Factor
```
Component: Open Hole (from data)
Inner String: Casing (from data)
Depth: 12300 - 15500 ft (from data)

Step 1: Calculate Base Capacity
Result: 🧮 Calculated
0.0177 bbl/ft [purple background]

Step 2: Apply Excess Factor
ℹ️ Explanation: Open hole sections often have irregular walls...
Result: 🧮 Calculated
0.0212 bbl/ft [purple background]

Step 3: Determine Length
Result: 🧮 Calculated
3200 ft [purple background]

Step 4: Calculate Volume
Result: 🧮 Calculated
68.0 bbl [purple background]

Segment Total Volume: 🧮 CALCULATED VALUE
68.0 bbl [bold purple, thick border, shadow]
```

### Final Summary
```
Total Inner: 🧮 Calculated
91.2 bbl [purple background]

Total Outer: 🧮 Calculated
68.0 bbl [purple background]

Total Circulated Volume 🧮 FINAL CALCULATED VALUE [pulsing]
159.2 bbl [extra large, gradient background, purple border]
```

## Testing Checklist

- [ ] All calculated values show purple badges
- [ ] All input data shows gray badges with "(from data)" label
- [ ] Segment totals have prominent styling
- [ ] Final total has maximum emphasis with animation
- [ ] Color contrast is sufficient for accessibility
- [ ] Badges are responsive on mobile devices
- [ ] Icons (🧮) display correctly across browsers

## Future Enhancements

- Add tooltips explaining what "calculated" means
- Add color-blind friendly mode
- Add option to toggle highlighting on/off
- Add export with highlighting preserved in PDF
- Add legend explaining the color scheme
