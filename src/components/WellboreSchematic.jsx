import React, { useState } from 'react';
import { Layers, Info } from 'lucide-react';
import { formatNumber } from '../utils/calculations';

export default function WellboreSchematic({ results }) {
  const [hoveredSegment, setHoveredSegment] = useState(null);

  // Find max depth for scaling
  const maxDepth = Math.max(
    ...results.innerCalculations.map(c => c.bottomDepth),
    ...results.outerCalculations.map(c => c.bottomDepth)
  );

  // SVG dimensions
  const svgWidth = 800;
  const svgHeight = 600;
  const margin = { top: 40, right: 200, bottom: 40, left: 100 };
  const plotWidth = svgWidth - margin.left - margin.right;
  const plotHeight = svgHeight - margin.top - margin.bottom;

  // Scale function
  const depthScale = (depth) => {
    return margin.top + (depth / maxDepth) * plotHeight;
  };

  // Diameter scale (for visualization, not to actual scale)
  const diameterScale = (diameter) => {
    return (diameter / 10) * 30; // Adjusted for visibility
  };

  // Build segments for visualization
  const innerSegments = results.innerCalculations.map((calc, idx) => ({
    id: `inner-${idx}`,
    type: 'inner',
    component: calc.componentType,
    topDepth: calc.topDepth,
    bottomDepth: calc.bottomDepth,
    innerDiameter: calc.innerDiameter,
    outerDiameter: calc.outerDiameter,
    volume: calc.totalVolume,
    color: '#0066CC',
    data: calc
  }));

  const outerSegments = results.outerCalculations.map((calc, idx) => ({
    id: `outer-${idx}`,
    type: 'outer',
    component: calc.componentType,
    topDepth: calc.topDepth,
    bottomDepth: calc.bottomDepth,
    outerDiameter: calc.holeDiameter || calc.prevCasingID,
    innerDiameter: calc.currentPipeOD,
    volume: calc.volume,
    color: calc.componentType === 'Open Hole' ? '#FF6B35' : '#00A651',
    data: calc
  }));

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center space-x-2 mb-4">
        <Layers className="w-5 h-5 text-slate-700" />
        <h3 className="text-lg font-semibold text-slate-900">Wellbore Schematic</h3>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* SVG Schematic */}
        <div className="flex-1 bg-slate-50 rounded-lg p-4 overflow-x-auto">
          <svg width={svgWidth} height={svgHeight} className="mx-auto">
            {/* Title */}
            <text x={svgWidth / 2} y={20} textAnchor="middle" className="text-sm font-semibold fill-slate-900">
              Wellbore Cross-Section
            </text>

            {/* Depth axis */}
            <line
              x1={margin.left - 20}
              y1={margin.top}
              x2={margin.left - 20}
              y2={margin.top + plotHeight}
              stroke="#94a3b8"
              strokeWidth="2"
            />

            {/* Depth labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
              const depth = maxDepth * fraction;
              const y = depthScale(depth);
              return (
                <g key={fraction}>
                  <line
                    x1={margin.left - 25}
                    y1={y}
                    x2={margin.left - 15}
                    y2={y}
                    stroke="#94a3b8"
                    strokeWidth="1"
                  />
                  <text
                    x={margin.left - 30}
                    y={y + 4}
                    textAnchor="end"
                    className="text-xs fill-slate-600"
                  >
                    {formatNumber(depth, 0)} ft
                  </text>
                </g>
              );
            })}

            {/* Center line */}
            <line
              x1={margin.left + plotWidth / 2}
              y1={margin.top}
              x2={margin.left + plotWidth / 2}
              y2={margin.top + plotHeight}
              stroke="#cbd5e1"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Outer segments (formation/casing) */}
            {outerSegments.map((segment) => {
              const topY = depthScale(segment.topDepth);
              const bottomY = depthScale(segment.bottomDepth);
              const outerRadius = diameterScale(segment.outerDiameter);
              const centerX = margin.left + plotWidth / 2;

              return (
                <g
                  key={segment.id}
                  onMouseEnter={() => setHoveredSegment(segment)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  className="cursor-pointer"
                >
                  {/* Left side */}
                  <rect
                    x={centerX - outerRadius}
                    y={topY}
                    width={outerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={hoveredSegment?.id === segment.id ? 0.8 : 0.3}
                    stroke={segment.color}
                    strokeWidth="2"
                  />
                  {/* Right side */}
                  <rect
                    x={centerX}
                    y={topY}
                    width={outerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={hoveredSegment?.id === segment.id ? 0.8 : 0.3}
                    stroke={segment.color}
                    strokeWidth="2"
                  />

                  {/* Label */}
                  {(bottomY - topY) > 30 && (
                    <text
                      x={centerX + outerRadius + 10}
                      y={(topY + bottomY) / 2}
                      className="text-xs fill-slate-700"
                    >
                      {segment.component}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Inner segments (pipe/casing) */}
            {innerSegments.map((segment) => {
              const topY = depthScale(segment.topDepth);
              const bottomY = depthScale(segment.bottomDepth);
              const outerRadius = diameterScale(segment.outerDiameter);
              const innerRadius = diameterScale(segment.innerDiameter);
              const centerX = margin.left + plotWidth / 2;

              return (
                <g
                  key={segment.id}
                  onMouseEnter={() => setHoveredSegment(segment)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  className="cursor-pointer"
                >
                  {/* Pipe wall - left side */}
                  <rect
                    x={centerX - outerRadius}
                    y={topY}
                    width={outerRadius - innerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={hoveredSegment?.id === segment.id ? 0.9 : 0.6}
                    stroke="#1e40af"
                    strokeWidth="1"
                  />
                  {/* Pipe wall - right side */}
                  <rect
                    x={centerX + innerRadius}
                    y={topY}
                    width={outerRadius - innerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={hoveredSegment?.id === segment.id ? 0.9 : 0.6}
                    stroke="#1e40af"
                    strokeWidth="1"
                  />

                  {/* Inner flow path */}
                  <rect
                    x={centerX - innerRadius}
                    y={topY}
                    width={innerRadius * 2}
                    height={bottomY - topY}
                    fill="#e0f2fe"
                    fillOpacity={0.5}
                    stroke="#0284c7"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                </g>
              );
            })}

            {/* Surface indicator */}
            <g>
              <rect
                x={margin.left}
                y={margin.top - 10}
                width={plotWidth}
                height={10}
                fill="#78716c"
              />
              <text
                x={margin.left - 5}
                y={margin.top - 2}
                textAnchor="end"
                className="text-xs font-semibold fill-slate-700"
              >
                SURFACE
              </text>
            </g>

            {/* Total Depth indicator */}
            <g>
              <line
                x1={margin.left}
                y1={margin.top + plotHeight}
                x2={margin.left + plotWidth}
                y2={margin.top + plotHeight}
                stroke="#ef4444"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <text
                x={margin.left + plotWidth + 5}
                y={margin.top + plotHeight + 4}
                className="text-xs font-semibold fill-red-600"
              >
                TD: {formatNumber(maxDepth, 0)} ft
              </text>
            </g>
          </svg>
        </div>

        {/* Legend and Info Panel */}
        <div className="lg:w-64 space-y-4">
          {/* Legend */}
          <div className="bg-slate-50 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3 flex items-center">
              <Info className="w-4 h-4 mr-2" />
              Legend
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded" style={{backgroundColor: '#0066CC'}}></div>
                <span className="text-slate-700">Pipe/Casing</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded opacity-50" style={{backgroundColor: '#00A651'}}></div>
                <span className="text-slate-700">Annulus (Casing)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded opacity-50" style={{backgroundColor: '#FF6B35'}}></div>
                <span className="text-slate-700">Open Hole</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-100 border border-blue-400 rounded"></div>
                <span className="text-slate-700">Flow Path</span>
              </div>
            </div>
          </div>

          {/* Hovered Segment Info */}
          {hoveredSegment && (
            <div className="bg-blue-50 border-2 border-vida-chart-blue rounded-lg p-4">
              <h4 className="font-semibold text-vida-chart-blue mb-2">{hoveredSegment.component}</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Type:</span>
                  <span className="font-medium text-slate-900">
                    {hoveredSegment.type === 'inner' ? 'Inner' : 'Outer'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Depth:</span>
                  <span className="font-medium text-slate-900">
                    {formatNumber(hoveredSegment.topDepth, 0)} - {formatNumber(hoveredSegment.bottomDepth, 0)} ft
                  </span>
                </div>
                {hoveredSegment.type === 'inner' && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-600">ID:</span>
                      <span className="font-medium text-slate-900">
                        {formatNumber(hoveredSegment.innerDiameter, 3)}"
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">OD:</span>
                      <span className="font-medium text-slate-900">
                        {formatNumber(hoveredSegment.outerDiameter, 3)}"
                      </span>
                    </div>
                  </>
                )}
                {hoveredSegment.type === 'outer' && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Outer Ø:</span>
                      <span className="font-medium text-slate-900">
                        {formatNumber(hoveredSegment.outerDiameter, 3)}"
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Pipe OD:</span>
                      <span className="font-medium text-slate-900">
                        {formatNumber(hoveredSegment.innerDiameter, 3)}"
                      </span>
                    </div>
                  </>
                )}
                <div className="border-t border-vida-chart-blue mt-2 pt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Volume:</span>
                    <span className="font-bold text-vida-chart-blue">
                      {formatNumber(hoveredSegment.volume, 1)} bbl
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Summary Stats */}
          <div className="bg-slate-50 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Wellbore Stats</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Total Depth:</span>
                <span className="font-medium text-slate-900">{formatNumber(maxDepth, 0)} ft</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Segments:</span>
                <span className="font-medium text-slate-900">
                  {innerSegments.length + outerSegments.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Total Volume:</span>
                <span className="font-bold text-vida-primary">
                  {formatNumber(results.totalCirculatedVolume, 1)} bbl
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-vida-chart-blue">
          <strong>Tip:</strong> Hover over segments in the schematic to see detailed information about each section.
        </p>
      </div>
    </div>
  );
}
