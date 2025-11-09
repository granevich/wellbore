import React, { useState } from 'react';
import { Table, ChevronDown, ChevronUp } from 'lucide-react';
import { formatNumber } from '../utils/calculations';

export default function ResultsTable({ results }) {
  const [showInner, setShowInner] = useState(true);
  const [showOuter, setShowOuter] = useState(true);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Table className="w-5 h-5 text-slate-700" />
        <h3 className="text-lg font-semibold text-slate-900">Detailed Calculations</h3>
      </div>

      {/* Inner Geometry Table */}
      <div className="mb-6">
        <button
          onClick={() => setShowInner(!showInner)}
          className="flex items-center justify-between w-full p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors mb-2 border-l-4 border-vida-chart-blue"
        >
          <span className="font-semibold text-vida-gray-900">Inner Geometry Calculations</span>
          {showInner ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {showInner && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Component
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Depth Range (ft)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    ID (in)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Capacity (bbl/ft)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Length (ft)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Pipe Volume (bbl)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Shoe Track (bbl)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Total (bbl)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {results.innerCalculations.map((calc, index) => (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-900">{calc.componentType}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {calc.topDepth} - {calc.bottomDepth}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{formatNumber(calc.innerDiameter, 3)}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{formatNumber(calc.capacity, 4)}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{formatNumber(calc.length, 0)}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{formatNumber(calc.pipeVolume, 1)}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{formatNumber(calc.shoeTrackVolume, 1)}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-900">
                      {formatNumber(calc.totalVolume, 1)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-blue-50 font-semibold border-t-2 border-vida-chart-blue">
                  <td colSpan="7" className="px-4 py-3 text-sm text-vida-gray-900 text-right">
                    Total Inner Volume:
                  </td>
                  <td className="px-4 py-3 text-sm font-bold" style={{color: '#0066CC'}}>
                    {formatNumber(results.totalInnerVolume, 1)} bbl
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Outer Geometry Table */}
      <div>
        <button
          onClick={() => setShowOuter(!showOuter)}
          className="flex items-center justify-between w-full p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors mb-2 border-l-4 border-vida-chart-green"
        >
          <span className="font-semibold text-vida-gray-900">Outer Geometry Calculations</span>
          {showOuter ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {showOuter && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Component
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Depth Range (ft)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Outer/Hole Ø (in)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Pipe OD (in)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Base Cap. (bbl/ft)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Excess (%)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Eff. Length (ft)
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">
                    Volume (bbl)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {results.outerCalculations.map((calc, index) => (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-900">{calc.componentType}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {calc.topDepth} - {calc.bottomDepth}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatNumber(calc.prevCasingID || calc.holeDiameter, 3)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatNumber(calc.currentPipeOD, 3)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatNumber(calc.baseCapacity || calc.capacity, 4)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {calc.annularExcess ? formatNumber(calc.annularExcess, 0) : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatNumber(calc.effectiveLength || calc.length, 0)}
                      {calc.ratholeLength > 0 && (
                        <span className="text-xs text-orange-600 ml-1">
                          (-{formatNumber(calc.ratholeLength, 0)} rathole)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-900">
                      {formatNumber(calc.volume, 1)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-green-50 font-semibold border-t-2 border-vida-chart-green">
                  <td colSpan="7" className="px-4 py-3 text-sm text-vida-gray-900 text-right">
                    Total Outer Volume:
                  </td>
                  <td className="px-4 py-3 text-sm font-bold" style={{color: '#00A651'}}>
                    {formatNumber(results.totalOuterVolume, 1)} bbl
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Grand Total */}
      <div className="mt-6 p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-lg border-2 border-vida-primary">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-vida-gray-900">Total Circulated Volume:</span>
          <span className="text-2xl font-bold text-vida-primary">
            {formatNumber(results.totalCirculatedVolume, 1)} bbl
          </span>
        </div>
      </div>
    </div>
  );
}
