import React, { useState, useRef } from 'react';
import { Calculator } from 'lucide-react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Panel } from 'primereact/panel';
import { calculateCirculatedVolume, formatNumber } from '../utils/calculations';
import ResultsTable from './ResultsTable';
import StepByStepCalculation from './StepByStepCalculation';
import WellboreSchematic from './WellboreSchematic';
import HelpDocumentation from './HelpDocumentation';

export default function WellboreCalculator() {
  const [geometryData, setGeometryData] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const fileInputRef = useRef(null);

  const parseCSV = (csvText) => {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row = {};
      headers.forEach((header, index) => {
        let value = values[index]?.trim();
        // Try to parse as number if possible
        if (value && !isNaN(value)) {
          value = parseFloat(value);
        }
        row[header] = value;
      });
      data.push(row);
    }
    return data;
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const fileExtension = file.name.split('.').pop().toLowerCase();
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        let parsedData;
        
        if (fileExtension === 'csv') {
          // Parse CSV
          const csvData = parseCSV(e.target.result);
          parsedData = csvData;
        } else if (fileExtension === 'json') {
          // Parse JSON
          parsedData = JSON.parse(e.target.result);
        } else {
          throw new Error('Unsupported file format. Please upload JSON or CSV.');
        }
        
        setGeometryData(parsedData);
        setError(null);
        
        // Calculate volumes
        const calculationResults = calculateCirculatedVolume(parsedData);
        setResults(calculationResults);
      } catch (err) {
        setError(`Invalid ${fileExtension.toUpperCase()} file: ${err.message}`);
        setGeometryData(null);
        setResults(null);
      }
    };
    reader.readAsText(file);
  };

  const handleExportResults = () => {
    if (!results) return;
    
    const exportData = {
      jobInfo: results.jobInfo,
      summary: {
        totalInnerVolume: formatNumber(results.totalInnerVolume, 2),
        totalOuterVolume: formatNumber(results.totalOuterVolume, 2),
        totalCirculatedVolume: formatNumber(results.totalCirculatedVolume, 2),
        innerPercentage: formatNumber(results.innerPercentage, 1),
        outerPercentage: formatNumber(results.outerPercentage, 1)
      },
      innerCalculations: results.innerCalculations,
      outerCalculations: results.outerCalculations
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wellbore-calculations-${results.jobInfo.jobCode || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-vida-gray-50 to-vida-gray-100">
      {/* Header */}
      <header className="bg-white shadow-md border-b-4 border-vida-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Calculator className="w-8 h-8 text-vida-primary" />
              <div>
                <h1 className="text-2xl font-bold text-vida-gray-900">
                  VIDA Wellbore Volume Calculator
                </h1>
                <p className="text-sm text-vida-gray-600 mt-1">
                  Halliburton Cementing Operations • Volume Calculations
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                label="Help" 
                icon="pi pi-question-circle" 
                onClick={() => setShowHelp(true)}
                className="p-button-secondary"
              />
              
              {results && (
                <Button 
                  label="Export Results" 
                  icon="pi pi-download" 
                  onClick={handleExportResults}
                  className="p-button-success"
                />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Upload Section */}
        {!geometryData && (
          <Card className="text-center">
            <div className="flex flex-col items-center">
              <i className="pi pi-upload text-6xl text-vida-primary mb-4"></i>
              <h2 className="text-xl font-semibold text-vida-gray-900 mb-2">
                Upload Geometry Data
              </h2>
              <p className="text-vida-gray-600 mb-6">
                Upload a JSON or CSV file containing wellbore geometry segments
              </p>
              
              <div className="flex items-center justify-center gap-4">
                <Button 
                  label="Choose File" 
                  icon="pi pi-upload" 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-button-lg"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                
                <Button 
                  label="View Documentation" 
                  icon="pi pi-book" 
                  onClick={() => setShowHelp(true)}
                  className="p-button-secondary p-button-lg"
                />
              </div>
              
              {error && (
                <Message severity="error" text={error} className="mt-6 w-full" />
              )}
              
              <div className="mt-8 text-left w-full max-w-4xl">
                <h3 className="font-semibold text-vida-gray-900 mb-3">What you'll get:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-vida-gray-700 mb-6">
                  <div className="flex items-start gap-2">
                    <i className="pi pi-check-circle text-vida-primary"></i>
                    <span>Automatic volume calculations</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <i className="pi pi-check-circle text-vida-primary"></i>
                    <span>Step-by-step walkthrough</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <i className="pi pi-check-circle text-vida-primary"></i>
                    <span>Interactive wellbore schematic</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <i className="pi pi-check-circle text-vida-primary"></i>
                    <span>Detailed results tables</span>
                  </div>
                </div>

                {/* SQL Data Extractor */}
                <Panel 
                  header="Database Data Extractor" 
                  toggleable 
                  collapsed
                  className="mt-4"
                  icons={<i className="pi pi-database text-vida-primary"></i>}
                >
                  <div className="text-sm text-vida-gray-700 mb-3">
                    <p className="mb-2">Use this SQL script to extract wellbore geometry data from your VIDA database:</p>
                    <div className="flex items-center gap-2 text-xs text-vida-gray-600 bg-vida-gray-50 p-2 rounded">
                      <i className="pi pi-info-circle"></i>
                      <span>Replace the JobId GUID with your target job ID</span>
                    </div>
                  </div>
                  <div className="relative">
                    <Button
                      icon="pi pi-copy"
                      label="Copy SQL"
                      className="absolute top-2 right-2 p-button-sm p-button-secondary"
                      onClick={() => {
                        const sql = document.getElementById('sql-script').textContent;
                        navigator.clipboard.writeText(sql);
                      }}
                    />
                    <pre id="sql-script" className="bg-vida-gray-900 text-vida-gray-50 p-4 rounded-lg overflow-x-auto text-xs font-mono" style={{maxHeight: '400px'}}>
{`-- Get all wellbore geometry data structured by Job ID with ShoeTrackLength and RatholeLength
DECLARE @JobIds TABLE (JobId UNIQUEIDENTIFIER);

INSERT INTO @JobIds VALUES
    ('BF5C8AE9-86FC-4BA6-9816-28F1F9BBC1C7')

-- Unified geometry query with ShoeTrackLength and RatholeLength
SELECT
    j.Id,
    j.JobCode,
    j.JobName,
    j.WellNumber,
    j.RatholeLength,
    ps.ShoeTrackLength,
    ps.ShoeTrackVolume,
    'InnerGeometry' AS GeometryType,
    ct.Name AS ComponentType,
    ig.InnerGeometryId AS GeometryId,
    ig.TopMeasuredDepth,
    ig.TopMeasuredDepthUnit,
    ig.BottomMeasuredDepth,
    ig.BottomMeasuredDepthUnit,
    ig.Grade,
    ig.InnerDiameter,
    ig.InnerDiameterUnit,
    ig.OuterDiameter,
    ig.OuterDiameterUnit,
    ig.Length,
    ig.LengthUnit,
    ig.Weight,
    ig.WeightUnit,
    ig.AverageJointLength,
    ig.AverageJointLengthUnit,
    ig.CouplingLength,
    ig.CouplingLengthUnit,
    ig.CouplingOuterDiameter,
    ig.CouplingOuterDiameterUnit,
    ig.PoissonsRatio,
    ig.PoissonsRatioUnit,
    ig.YoungsModulus,
    ig.YoungsModulusUnit,
    ig.ContactFrictionFactor,
    ig.ContactFrictionFactorUnit,
    ig.SpecificHeat,
    ig.SpecificHeatUnit,
    ig.ThermalConductivity,
    ig.ThermalConductivityUnit,
    ig.ThermalExpansion,
    ig.ThermalExpansionUnit,
    NULL AS AnnularExcess,
    NULL AS AnnularExcessUnit
FROM [dbo].[InnerGeometry] ig
INNER JOIN @JobIds jids ON ig.JobId = jids.JobId
INNER JOIN [dbo].[Job] j ON ig.JobId = j.Id
LEFT JOIN [dbo].[PumpSchedule] ps ON j.Id = ps.JobId
INNER JOIN [dbo].[ComponentType] ct ON ig.ComponentTypeId = ct.ComponentTypeId

UNION ALL

SELECT
    j.Id,
    j.JobCode,
    j.JobName,
    j.WellNumber,
    j.RatholeLength,
    ps.ShoeTrackLength,
    ps.ShoeTrackVolume,
    'InnerStringGeometry' AS GeometryType,
    ct.Name AS ComponentType,
    isg.InnerStringGeometryId AS GeometryId,
    isg.TopMeasuredDepth,
    isg.TopMeasuredDepthUnit,
    isg.BottomMeasuredDepth,
    isg.BottomMeasuredDepthUnit,
    isg.Grade,
    isg.InnerDiameter,
    isg.InnerDiameterUnit,
    isg.OuterDiameter,
    isg.OuterDiameterUnit,
    isg.Length,
    isg.LengthUnit,
    isg.Weight,
    isg.WeightUnit,
    isg.AverageJointLength,
    isg.AverageJointLengthUnit,
    isg.CouplingLength,
    isg.CouplingLengthUnit,
    isg.CouplingOuterDiameter,
    isg.CouplingOuterDiameterUnit,
    isg.PoissonsRatio,
    isg.PoissonsRatioUnit,
    isg.YoungsModulus,
    isg.YoungsModulusUnit,
    isg.ContactFrictionFactor,
    isg.ContactFrictionFactorUnit,
    isg.SpecificHeat,
    isg.SpecificHeatUnit,
    isg.ThermalConductivity,
    isg.ThermalConductivityUnit,
    isg.ThermalExpansion,
    isg.ThermalExpansionUnit,
    NULL AS AnnularExcess,
    NULL AS AnnularExcessUnit
FROM [dbo].[InnerStringGeometry] isg
INNER JOIN @JobIds jids ON isg.JobId = jids.JobId
INNER JOIN [dbo].[Job] j ON isg.JobId = j.Id
LEFT JOIN [dbo].[PumpSchedule] ps ON j.Id = ps.JobId
INNER JOIN [dbo].[ComponentType] ct ON isg.ComponentTypeId = ct.ComponentTypeId

UNION ALL

SELECT
    j.Id,
    j.JobCode,
    j.JobName,
    j.WellNumber,
    j.RatholeLength,
    ps.ShoeTrackLength,
    ps.ShoeTrackVolume,
    'OuterGeometry' AS GeometryType,
    ct.Name AS ComponentType,
    og.OuterGeometryId AS GeometryId,
    og.TopMeasuredDepth,
    og.TopMeasuredDepthUnit,
    og.BottomMeasuredDepth,
    og.BottomMeasuredDepthUnit,
    NULL AS Grade,
    og.InnerDiameter,
    og.InnerDiameterUnit,
    og.OuterDiameter,
    og.OuterDiameterUnit,
    og.Length,
    og.LengthUnit,
    NULL AS Weight,
    NULL AS WeightUnit,
    NULL AS AverageJointLength,
    NULL AS AverageJointLengthUnit,
    NULL AS CouplingLength,
    NULL AS CouplingLengthUnit,
    NULL AS CouplingOuterDiameter,
    NULL AS CouplingOuterDiameterUnit,
    NULL AS PoissonsRatio,
    NULL AS PoissonsRatioUnit,
    NULL AS YoungsModulus,
    NULL AS YoungsModulusUnit,
    og.ContactFrictionFactor,
    og.ContactFrictionFactorUnit,
    NULL AS SpecificHeat,
    NULL AS SpecificHeatUnit,
    NULL AS ThermalConductivity,
    NULL AS ThermalConductivityUnit,
    NULL AS ThermalExpansion,
    NULL AS ThermalExpansionUnit,
    og.AnnularExcess,
    og.AnnularExcessUnit
FROM [dbo].[OuterGeometry] og
INNER JOIN @JobIds jids ON og.JobId = jids.JobId
INNER JOIN [dbo].[Job] j ON og.JobId = j.Id
LEFT JOIN [dbo].[PumpSchedule] ps ON j.Id = ps.JobId
INNER JOIN [dbo].[ComponentType] ct ON og.ComponentTypeId = ct.ComponentTypeId

ORDER BY Id, TopMeasuredDepth, GeometryType;`}
                    </pre>
                  </div>
                  <div className="mt-3 text-xs text-vida-gray-600">
                    <p><strong>Note:</strong> Export the query results to JSON or CSV format and upload above.</p>
                  </div>
                </Panel>
              </div>
            </div>
          </Card>
        )}

        {/* Results Section */}
        {results && (
          <div className="space-y-4">
            {/* Job Info Card */}
            <Card className="vida-border-accent">
              <div className="flex items-center mb-4">
                <i className="pi pi-info-circle text-vida-primary text-xl mr-2"></i>
                <h2 className="text-lg font-semibold text-vida-gray-900">Job Information</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-vida-gray-600 uppercase tracking-wide">Job Code</p>
                  <p className="text-lg font-semibold text-vida-gray-900">{results.jobInfo.jobCode}</p>
                </div>
                <div>
                  <p className="text-sm text-vida-gray-600 uppercase tracking-wide">Job Name</p>
                  <p className="text-lg font-semibold text-vida-gray-900">{results.jobInfo.jobName}</p>
                </div>
                <div>
                  <p className="text-sm text-vida-gray-600 uppercase tracking-wide">Well Number</p>
                  <p className="text-lg font-semibold text-vida-gray-900">{results.jobInfo.wellNumber}</p>
                </div>
              </div>
            </Card>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-vida-chart-blue to-blue-700 rounded-lg shadow-md p-4 text-white border-l-4 border-blue-300">
                <p className="text-blue-100 text-xs font-semibold uppercase tracking-wide mb-1">Total Inner Volume</p>
                <p className="text-3xl font-bold">{formatNumber(results.totalInnerVolume, 1)} <span className="text-lg">bbl</span></p>
                <p className="text-blue-100 text-xs mt-1">{formatNumber(results.innerPercentage, 1)}% of total</p>
              </div>
              
              <div className="bg-gradient-to-br from-vida-chart-green to-green-700 rounded-lg shadow-md p-4 text-white border-l-4 border-green-300">
                <p className="text-green-100 text-xs font-semibold uppercase tracking-wide mb-1">Total Outer Volume</p>
                <p className="text-3xl font-bold">{formatNumber(results.totalOuterVolume, 1)} <span className="text-lg">bbl</span></p>
                <p className="text-green-100 text-xs mt-1">{formatNumber(results.outerPercentage, 1)}% of total</p>
              </div>
              
              <div className="bg-gradient-to-br from-vida-primary to-vida-primary-dark rounded-lg shadow-md p-4 text-white border-l-4 border-red-300">
                <p className="text-red-100 text-xs font-semibold uppercase tracking-wide mb-1">Total Circulated Volume</p>
                <p className="text-3xl font-bold">{formatNumber(results.totalCirculatedVolume, 1)} <span className="text-lg">bbl</span></p>
                <p className="text-red-100 text-xs mt-1">Inner + Outer</p>
              </div>
            </div>

            {/* Wellbore Schematic */}
            <WellboreSchematic results={results} />

            {/* Detailed Results Tables */}
            <ResultsTable results={results} />

            {/* Step-by-Step Calculation */}
            <StepByStepCalculation results={results} />

            {/* Reset Button */}
            <div className="flex justify-center">
              <Button 
                label="Upload New File" 
                icon="pi pi-refresh" 
                onClick={() => {
                  setGeometryData(null);
                  setResults(null);
                  setError(null);
                }}
                className="p-button-secondary p-button-lg"
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t-4 border-vida-primary bg-white shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-vida-gray-600">
            <span className="font-bold text-vida-primary">Halliburton VIDA</span> Wellbore Volume Calculator • Cementing Operations
          </p>
        </div>
      </footer>

      {/* Help Documentation Modal */}
      <HelpDocumentation isOpen={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
}
