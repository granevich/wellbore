import React, { useState, useRef } from 'react';
import { Calculator } from 'lucide-react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Panel } from 'primereact/panel';
import { InputText } from 'primereact/inputtext';
import { calculateCirculatedVolume, formatNumber } from '../utils/calculations';
import ResultsTable from './ResultsTable';
import StepByStepCalculation from './StepByStepCalculation';
import WellboreSchematic from './WellboreSchematic';
import HelpDocumentation from './HelpDocumentation';
import ManualDataEntry from './ManualDataEntry';

export default function WellboreCalculator() {
  const [geometryData, setGeometryData] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [jobId, setJobId] = useState('BF5C8AE9-86FC-4BA6-9816-28F1F9BBC1C7');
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

  const handleManualDataSubmit = (manualData) => {
    try {
      setGeometryData(manualData);
      setError(null);

      // Calculate volumes
      const calculationResults = calculateCirculatedVolume(manualData);
      setResults(calculationResults);
    } catch (err) {
      setError(`Calculation error: ${err.message}`);
      setGeometryData(null);
      setResults(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-vida-gray-900 via-vida-gray-800 to-vida-gray-900">
      {/* Header - Dark Theme */}
      <header className="bg-gradient-to-r from-vida-gray-900 via-vida-gray-800 to-vida-gray-900 shadow-lg border-b-2 border-vida-primary">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div>
                <h1 className="text-lg font-bold text-white">
                  VIDA Wellbore Volume Calculator
                </h1>
                <p className="text-xs text-vida-gray-300">
                  <span className="text-vida-primary font-semibold">Halliburton</span> Cementing Operations
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                label="Help"
                icon="pi pi-question-circle"
                onClick={() => setShowHelp(true)}
                className="p-button-outlined p-button-sm"
                style={{borderColor: 'white', color: 'white'}}
              />

              {results && (
                <Button
                  label="Export"
                  icon="pi pi-download"
                  onClick={handleExportResults}
                  className="p-button-success p-button-sm"
                />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4">
        {/* Upload Section - Dark Theme */}
        {!geometryData && (
          <div className="bg-gradient-to-br from-vida-gray-800 to-vida-gray-900 rounded-lg shadow-xl p-5 border border-vida-primary">
            <div className="flex flex-col items-center">
              <h2 className="text-lg font-bold text-white mb-2">
                Upload Geometry Data
              </h2>
              <p className="text-sm text-vida-gray-300 mb-4 text-center max-w-md">
                Upload a JSON or CSV file containing wellbore geometry segments
              </p>

              <div className="flex items-center justify-center gap-3 mb-4">
                <Button
                  label="Choose File"
                  icon="pi pi-upload"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-button-sm p-button-danger"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <Button
                  label="Manual Entry"
                  icon="pi pi-pencil"
                  onClick={() => setShowManualEntry(true)}
                  className="p-button-sm p-button-success"
                />

                <Button
                  label="Documentation"
                  icon="pi pi-book"
                  onClick={() => setShowHelp(true)}
                  className="p-button-outlined p-button-sm"
                  style={{borderColor: 'white', color: 'white'}}
                />
              </div>
              
              {error && (
                <div className="mt-3 w-full max-w-md">
                  <Message severity="error" text={error} className="w-full text-sm" />
                </div>
              )}

              {/* What you'll get - Dark Theme */}
              <div className="mt-5 text-left w-full max-w-4xl bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm border border-white border-opacity-20">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <i className="pi pi-sparkles text-vida-primary text-sm"></i>
                  What you'll get:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="flex items-start gap-2 text-vida-gray-200">
                    <i className="pi pi-check-circle text-vida-primary text-sm"></i>
                    <span>Complete volume calculations for inner and outer geometry</span>
                  </div>
                  <div className="flex items-start gap-2 text-vida-gray-200">
                    <i className="pi pi-check-circle text-vida-primary text-sm"></i>
                    <span>Step-by-step calculation breakdown</span>
                  </div>
                  <div className="flex items-start gap-2 text-vida-gray-200">
                    <i className="pi pi-check-circle text-vida-primary text-sm"></i>
                    <span>Interactive wellbore schematic</span>
                  </div>
                  <div className="flex items-start gap-2 text-vida-gray-200">
                    <i className="pi pi-check-circle text-vida-primary text-sm"></i>
                    <span>Detailed results tables</span>
                  </div>
                </div>

                {/* SQL Data Extractor - Dark Theme */}
                <Panel
                  header="Database Data Extractor"
                  toggleable
                  collapsed
                  className="mt-4"
                  icons={<i className="pi pi-database text-vida-primary text-sm"></i>}
                  style={{backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)'}}
                >
                  <div className="text-xs text-vida-gray-200 mb-3">
                    <p className="mb-2">Use this SQL script to extract wellbore geometry data from your VIDA database:</p>
                    
                    {/* Job ID Input Field */}
                    <div className="mb-3">
                      <label htmlFor="jobIdInput" className="block text-xs font-semibold text-vida-gray-100 mb-1">
                        <i className="pi pi-key text-vida-primary mr-1 text-xs"></i>
                        Job ID (GUID)
                      </label>
                      <div className="flex gap-2">
                        <InputText
                          id="jobIdInput"
                          value={jobId}
                          onChange={(e) => setJobId(e.target.value)}
                          placeholder="Enter Job ID"
                          className="flex-1 p-inputtext-sm text-xs"
                          style={{
                            backgroundColor: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: '#fff',
                            padding: '0.4rem'
                          }}
                        />
                        <Button
                          icon="pi pi-refresh"
                          tooltip="Reset to default"
                          tooltipOptions={{ position: 'top' }}
                          className="p-button-sm p-button-secondary"
                          style={{padding: '0.4rem'}}
                          onClick={() => setJobId('BF5C8AE9-86FC-4BA6-9816-28F1F9BBC1C7')}
                        />
                      </div>
                      <small className="text-vida-gray-400 mt-1 block text-xs">
                        SQL script below updates automatically
                      </small>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-vida-gray-300 bg-vida-primary bg-opacity-20 p-2 rounded border border-vida-primary">
                      <i className="pi pi-info-circle text-vida-primary text-xs"></i>
                      <span>SQL updates automatically with your Job ID</span>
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
    ('${jobId}')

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
                  <div className="mt-3 text-xs text-vida-gray-300">
                    <p><strong className="text-vida-primary">Note:</strong> Export the query results to JSON or CSV format and upload above.</p>
                  </div>
                </Panel>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {results && (
          <div className="space-y-3">
            {/* Compact Job Info & Key Metrics */}
            <div className="bg-gradient-to-r from-vida-gray-900 via-vida-gray-800 to-vida-gray-900 rounded-lg shadow-lg p-3 border border-vida-primary">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {/* Left: Job Information */}
                <div className="bg-white bg-opacity-10 rounded-lg p-2 backdrop-blur-sm">
                  <div className="flex items-center gap-2 mb-2 pb-1 border-b border-white border-opacity-20">
                    <i className="pi pi-briefcase text-vida-primary text-sm"></i>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wide">Job Information</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <p className="text-[10px] text-vida-gray-300 uppercase tracking-wider mb-0.5">Job Code</p>
                      <p className="text-xs font-bold text-white truncate" title={results.jobInfo.jobCode}>{results.jobInfo.jobCode}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-vida-gray-300 uppercase tracking-wider mb-0.5">Job Name</p>
                      <p className="text-xs font-bold text-white truncate" title={results.jobInfo.jobName}>{results.jobInfo.jobName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-vida-gray-300 uppercase tracking-wider mb-0.5">Well #</p>
                      <p className="text-xs font-bold text-white truncate" title={results.jobInfo.wellNumber}>{results.jobInfo.wellNumber}</p>
                    </div>
                  </div>
                </div>

                {/* Right: Quick Stats */}
                <div className="bg-white bg-opacity-10 rounded-lg p-2 backdrop-blur-sm">
                  <div className="flex items-center gap-2 mb-2 pb-1 border-b border-white border-opacity-20">
                    <i className="pi pi-chart-bar text-vida-primary text-sm"></i>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wide">Quick Stats</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <p className="text-[10px] text-vida-gray-300 uppercase tracking-wider mb-0.5">Segments</p>
                      <p className="text-xs font-bold text-white">
                        {results.innerCalculations.length + results.outerCalculations.length}
                        <span className="text-[10px] text-vida-gray-400 ml-1">tot</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-vida-gray-300 uppercase tracking-wider mb-0.5">Max Depth</p>
                      <p className="text-xs font-bold text-white">
                        {formatNumber(Math.max(...results.innerCalculations.map(c => c.bottomDepth)), 0)}
                        <span className="text-[10px] text-vida-gray-400 ml-1">ft</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-vida-gray-300 uppercase tracking-wider mb-0.5">Components</p>
                      <p className="text-xs font-bold text-white">
                        {new Set([...results.innerCalculations.map(c => c.componentType), ...results.outerCalculations.map(c => c.componentType)]).size}
                        <span className="text-[10px] text-vida-gray-400 ml-1">types</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Volume Summary - Dark Theme */}
            <div className="bg-gradient-to-r from-vida-gray-900 via-vida-gray-800 to-vida-gray-900 rounded-lg shadow-lg p-3 border border-vida-primary">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-white border-opacity-20">
                <div className="flex items-center gap-2">
                  <i className="pi pi-calculator text-vida-primary text-base"></i>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wide">Volume Summary</h2>
                </div>
                <div className="text-xs text-vida-gray-300 bg-white bg-opacity-10 px-2 py-1 rounded-full border border-white border-opacity-20">
                  <i className="pi pi-clock mr-1 text-vida-primary text-xs"></i>
                  {new Date().toLocaleTimeString()}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Inner Volume */}
                <div className="bg-white bg-opacity-10 rounded-lg p-2 backdrop-blur-sm border border-white border-opacity-20">
                  <div className="flex items-center justify-between mb-2 pb-1 border-b border-white border-opacity-20">
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Inner Volume</span>
                    <i className="pi pi-arrow-down text-blue-400 text-sm"></i>
                  </div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-2xl font-bold text-white">{formatNumber(results.totalInnerVolume, 1)}</span>
                    <span className="text-sm font-semibold text-blue-400">bbl</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-vida-gray-300 font-medium">{formatNumber(results.innerPercentage, 1)}%</span>
                    <span className="bg-blue-500 bg-opacity-30 text-blue-300 px-2 py-0.5 rounded font-semibold border border-blue-400">{results.innerCalculations.length} seg</span>
                  </div>
                </div>

                {/* Outer Volume */}
                <div className="bg-white bg-opacity-10 rounded-lg p-2 backdrop-blur-sm border border-white border-opacity-20">
                  <div className="flex items-center justify-between mb-2 pb-1 border-b border-white border-opacity-20">
                    <span className="text-[10px] font-bold text-green-400 uppercase tracking-wider">Outer Volume</span>
                    <i className="pi pi-arrow-up text-green-400 text-sm"></i>
                  </div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-2xl font-bold text-white">{formatNumber(results.totalOuterVolume, 1)}</span>
                    <span className="text-sm font-semibold text-green-400">bbl</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-vida-gray-300 font-medium">{formatNumber(results.outerPercentage, 1)}%</span>
                    <span className="bg-green-500 bg-opacity-30 text-green-300 px-2 py-0.5 rounded font-semibold border border-green-400">{results.outerCalculations.length} seg</span>
                  </div>
                </div>

                {/* Total Circulated Volume */}
                <div className="bg-white bg-opacity-10 rounded-lg p-2 backdrop-blur-sm border border-white border-opacity-20">
                  <div className="flex items-center justify-between mb-2 pb-1 border-b border-white border-opacity-20">
                    <span className="text-[10px] font-bold text-vida-primary uppercase tracking-wider">Total Circulated</span>
                    <i className="pi pi-sync text-vida-primary text-sm"></i>
                  </div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-2xl font-bold text-white">{formatNumber(results.totalCirculatedVolume, 1)}</span>
                    <span className="text-sm font-semibold text-vida-primary">bbl</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-vida-gray-300 font-medium">Inner + Outer</span>
                    <span className="bg-vida-primary bg-opacity-30 text-red-300 px-2 py-0.5 rounded font-semibold border border-vida-primary">100%</span>
                  </div>
                </div>
              </div>

              {/* Additional Metrics Bar */}
              <div className="mt-3 pt-3 border-t border-white border-opacity-20">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="text-[10px] text-vida-gray-400 uppercase tracking-wider mb-0.5">Avg Inner</p>
                    <p className="text-xs font-bold text-white">{formatNumber(results.totalInnerVolume / results.innerCalculations.length, 1)} <span className="text-[10px] text-vida-gray-400">bbl</span></p>
                  </div>
                  <div>
                    <p className="text-[10px] text-vida-gray-400 uppercase tracking-wider mb-0.5">Avg Outer</p>
                    <p className="text-xs font-bold text-white">{formatNumber(results.totalOuterVolume / results.outerCalculations.length, 1)} <span className="text-[10px] text-vida-gray-400">bbl</span></p>
                  </div>
                  <div>
                    <p className="text-[10px] text-vida-gray-400 uppercase tracking-wider mb-0.5">Ratio</p>
                    <p className="text-xs font-bold text-white">{formatNumber(results.totalInnerVolume / results.totalOuterVolume, 2)} <span className="text-[10px] text-vida-gray-400">:1</span></p>
                  </div>
                  <div>
                    <p className="text-[10px] text-vida-gray-400 uppercase tracking-wider mb-0.5">Segments</p>
                    <p className="text-xs font-bold text-white">{results.innerCalculations.length + results.outerCalculations.length} <span className="text-[10px] text-vida-gray-400">pcs</span></p>
                  </div>
                </div>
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
                className="p-button-secondary p-button-sm"
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer - Dark Theme */}
      <footer className="mt-6 py-3 border-t-2 border-vida-primary bg-gradient-to-r from-vida-gray-900 via-vida-gray-800 to-vida-gray-900">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
          <div className="flex items-center justify-center gap-2">
            <p className="text-center text-xs text-vida-gray-300">
              <span className="font-bold text-vida-primary">Halliburton VIDA</span> Wellbore Volume Calculator • {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </footer>

      {/* Help Documentation Modal */}
      <HelpDocumentation isOpen={showHelp} onClose={() => setShowHelp(false)} />

      {/* Manual Data Entry Modal */}
      <ManualDataEntry
        visible={showManualEntry}
        onHide={() => setShowManualEntry(false)}
        onDataSubmit={handleManualDataSubmit}
      />
    </div>
  );
}
