# CSV Import Format Guide

## Overview
The VIDA Wellbore Volume Calculator now supports both **JSON** and **CSV** file formats for importing wellbore geometry data.

## CSV Format Requirements

### File Extension
- `.csv` (comma-separated values)

### Structure
The CSV file should have:
1. **Header row** (first line) with column names
2. **Data rows** (subsequent lines) with values

### Required Columns

The CSV should match the structure of the SQL query output with these key columns:

#### Job Information
- `JobCode` - Job identifier code
- `JobName` - Name of the job
- `WellNumber` - Well identification number
- `RatholeLength` - Rathole length value
- `ShoeTrackLength` - Shoe track length value
- `ShoeTrackVolume` - Shoe track volume value

#### Geometry Information
- `GeometryType` - Type: "InnerGeometry", "InnerStringGeometry", or "OuterGeometry"
- `ComponentType` - Component name (e.g., "Casing", "Drill Pipe", "Open Hole")
- `TopMeasuredDepth` - Top depth measurement
- `BottomMeasuredDepth` - Bottom depth measurement

#### Dimensions
- `InnerDiameter` - Inner diameter value
- `OuterDiameter` - Outer diameter value
- `Length` - Length value
- `AnnularExcess` - Annular excess percentage (for outer geometry)

#### Optional Fields
- `Grade` - Material grade
- `Weight` - Weight value
- `AverageJointLength` - Average joint length
- `CouplingLength` - Coupling length
- `CouplingOuterDiameter` - Coupling outer diameter
- Various material properties (Poisson's ratio, Young's modulus, etc.)

## Example CSV Format

```csv
JobCode,JobName,WellNumber,RatholeLength,ShoeTrackLength,ShoeTrackVolume,GeometryType,ComponentType,TopMeasuredDepth,BottomMeasuredDepth,InnerDiameter,OuterDiameter,Length,AnnularExcess
JOB-001,Test Well,WELL-123,50,100,15.5,InnerGeometry,Casing,0,5000,8.681,9.625,5000,
JOB-001,Test Well,WELL-123,50,100,15.5,InnerGeometry,Drill Pipe,5000,10000,4.276,5.000,5000,
JOB-001,Test Well,WELL-123,50,100,15.5,OuterGeometry,Open Hole,5000,10000,8.681,12.250,5000,10
```

## Exporting from SQL Server

### Method 1: SQL Server Management Studio (SSMS)
1. Run the provided SQL query
2. Right-click on results grid
3. Select "Save Results As..."
4. Choose "CSV" format
5. Save the file

### Method 2: Using BCP Utility
```bash
bcp "SELECT * FROM ..." queryout "output.csv" -c -t, -S ServerName -d DatabaseName -T
```

### Method 3: PowerShell
```powershell
Invoke-Sqlcmd -Query "SELECT * FROM ..." -ServerInstance "ServerName" -Database "DatabaseName" | Export-Csv -Path "output.csv" -NoTypeInformation
```

## CSV Parsing Features

### Automatic Type Detection
- **Numbers**: Automatically parsed as floats
- **Text**: Kept as strings
- **Empty values**: Handled gracefully

### Delimiter
- Standard comma (`,`) delimiter
- Values with commas should be quoted

### Header Handling
- First row is treated as headers
- Column names are trimmed of whitespace
- Case-sensitive matching

## Comparison: JSON vs CSV

| Feature | JSON | CSV |
|---------|------|-----|
| **File Size** | Larger | Smaller |
| **Readability** | Structured | Tabular |
| **Excel Support** | Limited | Native |
| **Nested Data** | Yes | No |
| **Best For** | Complex structures | Flat data tables |

## Best Practices

### ✅ Do's
- Include all required columns
- Use consistent units across rows
- Export directly from SQL query results
- Verify data before upload
- Keep column names exactly as specified

### ❌ Don'ts
- Don't use semicolons as delimiters
- Don't include extra header rows
- Don't use special characters in values without quotes
- Don't mix data types in same column
- Don't include summary rows

## Troubleshooting

### Common Errors

**"Invalid CSV file"**
- Check that first row contains headers
- Verify comma delimiter is used
- Ensure file is saved as UTF-8

**"Missing required fields"**
- Verify all required columns are present
- Check column name spelling
- Ensure headers match exactly

**"Cannot parse number"**
- Check for non-numeric characters in number fields
- Verify decimal separator is period (.)
- Remove currency symbols or units

## Example Workflow

1. **Run SQL Query** in SSMS or database tool
2. **Export Results** to CSV format
3. **Verify File** - open in Excel/text editor
4. **Upload to Calculator** using "Choose File" button
5. **Review Results** - calculations appear automatically

## File Size Limits

- **Recommended**: < 5 MB
- **Maximum**: 10 MB
- For larger datasets, consider filtering by job or depth range

## Data Validation

The calculator automatically validates:
- ✅ File format (CSV or JSON)
- ✅ Required columns present
- ✅ Numeric values are valid
- ✅ Depth ranges are logical
- ✅ Geometry types are recognized

## Support

If you encounter issues with CSV import:
1. Verify CSV format matches guide
2. Check error message for specific issue
3. Try JSON format as alternative
4. Consult documentation in Help section

## Version History

- **v2.0** - Added CSV import support
- **v1.0** - JSON-only import

---

**Note**: Both JSON and CSV formats are fully supported. Choose the format that best fits your workflow and data export capabilities.
