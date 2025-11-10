# Quick Start Guide

## 🚀 Getting Started in 3 Steps

### 1. Install & Run
```bash
cd wellbore-calculator-app
npm install
npm run dev
```

Open browser to: **http://localhost:5173**

### 2. Upload Data
Click **"Choose File"** and select `geometry_data.json` from the parent directory

### 3. Explore Results
The application automatically displays:
- ✅ Summary cards with total volumes
- ✅ Step-by-step calculation walkthrough
- ✅ Interactive wellbore schematic
- ✅ Volume distribution charts
- ✅ Detailed calculation tables

---

## 🎯 Key Features at a Glance

### 📊 Step-by-Step Calculation
**What it does**: Shows every calculation step with formulas and results

**How to use**:
1. Click **"Auto Play"** to watch calculations unfold automatically
2. Use **Previous/Next** buttons to navigate manually
3. Review each formula, calculation, and result
4. See running totals as you progress

**Perfect for**:
- Understanding how volumes are calculated
- Verifying calculation methodology
- Educational presentations
- Quality assurance

---

### 🏗️ Wellbore Schematic
**What it does**: Visual cross-section of your wellbore with all segments

**How to use**:
1. View the schematic automatically after upload
2. **Hover over any segment** to see:
   - Component type
   - Depth range
   - Diameters
   - Calculated volume
3. Check the legend for color meanings
4. Review wellbore stats in the side panel

**Perfect for**:
- Visual verification of geometry
- Client presentations
- Understanding wellbore construction
- Spotting configuration issues

---

### 📈 Interactive Charts
**Pie Chart**: Shows inner vs outer volume distribution
**Bar Chart**: Compares volumes by depth intervals

---

### 📋 Detailed Tables
Expandable tables showing:
- All calculation parameters
- Capacity, length, and volume for each segment
- Excess factors and rathole adjustments
- Running totals

---

## 💡 Example Workflow

### Scenario: Verify Cement Volume for Job H033539

1. **Upload** `geometry_data.json`
   - Job: H033539 (8-1/2" Open Hole KOP)
   - Well: BN3i1

2. **Check Summary**
   - Total Inner: 188.3 bbl (25.8%)
   - Total Outer: 541.2 bbl (74.2%)
   - **Total Circulated: 729.5 bbl**

3. **Walk Through Calculations**
   - Click "Auto Play"
   - Watch as each segment is calculated
   - Verify formulas and results

4. **Examine Schematic**
   - See 9-5/8" casing from 0-8,400 ft
   - Two drill pipe segments inside
   - Open hole section 8,400-10,800 ft
   - Hover to verify dimensions

5. **Review Details**
   - Expand Inner Geometry table
   - Check drill pipe segments:
     - 5-7/8" DP: 77.7 bbl
     - 4-1/2" DP: 110.6 bbl
   - Expand Outer Geometry table
   - Verify annulus and open hole volumes

6. **Export Results**
   - Click "Export Results"
   - Save JSON for reporting

---

## 🎨 Visual Guide

### Color Coding

**In Schematic**:
- 🔵 **Blue**: Pipe/Casing (inner geometry)
- 🟢 **Green**: Annulus in casing
- 🟠 **Orange**: Open hole sections
- 💧 **Light Blue**: Flow path inside pipe

**In Charts**:
- 🔵 **Blue**: Inner volumes
- 🟢 **Green**: Outer volumes
- 🟣 **Purple**: Total circulated volume

---

## 📝 Input Data Format

Your JSON file should contain an array of segments:

```json
[
  {
    "JobCode": "H033539",
    "JobName": "8-1/2'' Open Hole KOP",
    "WellNumber": "BN3i1",
    "GeometryType": "InnerGeometry",
    "ComponentType": "Drill Pipe",
    "TopMeasuredDepth": 0.0,
    "BottomMeasuredDepth": 3011.0,
    "InnerDiameter": 5.153,
    "OuterDiameter": 5.875,
    "Length": 3011.0,
    ...
  },
  ...
]
```

**Required Fields**:
- GeometryType, ComponentType
- TopMeasuredDepth, BottomMeasuredDepth, Length
- InnerDiameter (and OuterDiameter for inner geometry)

**Optional Fields**:
- AnnularExcess (for open hole)
- RatholeLength (for deepest open hole)
- ShoeTrackLength/ShoeTrackVolume (for casing)

---

## ⚡ Pro Tips

### For Best Results:
1. ✅ Ensure depths are continuous (no gaps)
2. ✅ Verify diameters make physical sense (inner < outer)
3. ✅ Include excess factors for open hole sections
4. ✅ Account for rathole in deepest segment

### Navigation Tips:
1. 🖱️ **Hover** over schematic segments for instant details
2. ⏯️ Use **Auto Play** for quick overview
3. 📊 Check **charts** for visual anomalies
4. 📋 Expand **tables** for detailed verification

### Troubleshooting:
- **No results?** Check JSON format and required fields
- **Wrong volumes?** Verify diameters and depths
- **Missing segments?** Ensure GeometryType is set correctly
- **Schematic looks odd?** Check that inner pipe fits in outer boundary

---

## 🎓 Learning Path

### Beginner:
1. Upload example data
2. Watch Auto Play through all steps
3. Hover over schematic segments
4. Review summary cards

### Intermediate:
1. Navigate step-by-step manually
2. Compare chart distributions
3. Expand and review detailed tables
4. Export results

### Advanced:
1. Verify each calculation formula
2. Cross-reference schematic with tables
3. Check for edge cases (rathole, shoe track)
4. Use for production job planning

---

## 📞 Need Help?

1. **Feature Details**: See `FEATURES.md`
2. **Installation Issues**: See `README.md`
3. **Calculation Questions**: See `wellbore-circulated-mud-volume-calculations.md` in parent directory
4. **Example Data**: Use `geometry_data.json` in parent directory

---

## 🎉 You're Ready!

The application is now running at **http://localhost:5173**

Upload your data and start exploring! 🚀
