import React, { useState } from 'react';
import { Upload, Download, Calculator, BarChart3, HelpCircle } from 'lucide-react';
import { calculateCirculatedVolume, formatNumber } from '../utils/calculations';
import VolumeChart from './VolumeChart';
import DepthProfile from './DepthProfile';
import ResultsTable from './ResultsTable';
import StepByStepCalculation from './StepByStepCalculation';
import WellboreSchematic from './WellboreSchematic';
import HelpDocumentation from './HelpDocumentation';

export default function WellboreCalculator() {
  const [geometryData, setGeometryData] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [showHelp, setShowHelp] = useState(false);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        setGeometryData(json);
        setError(null);
        
        // Calculate volumes
        const calculationResults = calculateCirculatedVolume(json);
        setResults(calculationResults);
      } catch (err) {
        setError('Invalid JSON file: ' + err.message);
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
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowHelp(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-vida-gray-700 text-white rounded-lg hover:bg-vida-gray-800 transition-colors shadow-sm"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Help</span>
              </button>
              
              {results && (
                <button
                  onClick={handleExportResults}
                  className="flex items-center space-x-2 px-4 py-2 bg-vida-chart-green text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Results</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        {!geometryData && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <Upload className="w-16 h-16 text-vida-primary mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-vida-gray-900 mb-2">
              Upload Geometry Data
            </h2>
            <p className="text-vida-gray-600 mb-6">
              Upload a JSON file containing wellbore geometry segments
            </p>
            
            <div className="flex items-center justify-center space-x-4">
              <label className="inline-flex items-center px-6 py-3 bg-vida-primary text-white rounded-lg hover:bg-vida-primary-dark cursor-pointer transition-colors shadow-md font-semibold">
                <Upload className="w-5 h-5 mr-2" />
                <span>Choose File</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              
              <button
                onClick={() => setShowHelp(true)}
                className="inline-flex items-center px-6 py-3 bg-vida-gray-200 text-vida-gray-700 rounded-lg hover:bg-vida-gray-300 transition-colors"
              >
                <HelpCircle className="w-5 h-5 mr-2" />
                <span>View Documentation</span>
              </button>
            </div>
            
            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}
            
            <div className="mt-8 text-left max-w-2xl mx-auto">
              <h3 className="font-semibold text-vida-gray-900 mb-3">What you'll get:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-vida-gray-700">
                <div className="flex items-start space-x-2">
                  <span className="text-vida-primary font-bold">✓</span>
                  <span>Automatic volume calculations</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-vida-primary font-bold">✓</span>
                  <span>Step-by-step walkthrough</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-vida-primary font-bold">✓</span>
                  <span>Interactive wellbore schematic</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-vida-primary font-bold">✓</span>
                  <span>Visual charts and tables</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {results && (
          <div className="space-y-6">
            {/* Job Info Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-vida-gray-900 mb-4 flex items-center">
                <span className="w-1 h-6 bg-vida-primary mr-3 rounded"></span>
                Job Information
              </h2>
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
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-vida-chart-blue to-blue-700 rounded-xl shadow-lg p-6 text-white border-l-4 border-blue-300">
                <p className="text-blue-100 text-xs font-semibold uppercase tracking-wide mb-2">Total Inner Volume</p>
                <p className="text-4xl font-bold">{formatNumber(results.totalInnerVolume, 1)} <span className="text-xl">bbl</span></p>
                <p className="text-blue-100 text-sm mt-2">{formatNumber(results.innerPercentage, 1)}% of total</p>
              </div>
              
              <div className="bg-gradient-to-br from-vida-chart-green to-green-700 rounded-xl shadow-lg p-6 text-white border-l-4 border-green-300">
                <p className="text-green-100 text-xs font-semibold uppercase tracking-wide mb-2">Total Outer Volume</p>
                <p className="text-4xl font-bold">{formatNumber(results.totalOuterVolume, 1)} <span className="text-xl">bbl</span></p>
                <p className="text-green-100 text-sm mt-2">{formatNumber(results.outerPercentage, 1)}% of total</p>
              </div>
              
              <div className="bg-gradient-to-br from-vida-primary to-vida-primary-dark rounded-xl shadow-lg p-6 text-white border-l-4 border-red-300">
                <p className="text-red-100 text-xs font-semibold uppercase tracking-wide mb-2">Total Circulated Volume</p>
                <p className="text-4xl font-bold">{formatNumber(results.totalCirculatedVolume, 1)} <span className="text-xl">bbl</span></p>
                <p className="text-red-100 text-sm mt-2">Inner + Outer</p>
              </div>
            </div>

            {/* Step-by-Step Calculation */}
            <StepByStepCalculation results={results} />

            {/* Wellbore Schematic */}
            <WellboreSchematic results={results} />

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <VolumeChart results={results} />
              <DepthProfile results={results} />
            </div>

            {/* Detailed Results Tables */}
            <ResultsTable results={results} />

            {/* Reset Button */}
            <div className="flex justify-center">
              <button
                onClick={() => {
                  setGeometryData(null);
                  setResults(null);
                  setError(null);
                }}
                className="px-6 py-3 bg-vida-gray-700 text-white rounded-lg hover:bg-vida-gray-800 transition-colors shadow-md font-semibold"
              >
                Upload New File
              </button>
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
