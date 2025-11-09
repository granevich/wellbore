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

  // SVG dimensions - increased to prevent overlapping
  const svgWidth = 1000;
  const svgHeight = 700;
  const margin = { top: 60, right: 250, bottom: 50, left: 150 };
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

  // Color schemes with high contrast
  const getInnerColor = (componentType, idx) => {
    const colors = {
      'Casing': '#1E3A8A',        // Deep Blue
      'Drill Pipe': '#7C3AED',    // Purple
      'HWDP': '#DB2777',          // Pink
      'Drill Collar': '#DC2626',  // Red
      'BHA': '#EA580C',           // Orange
    };
    return colors[componentType] || ['#1E40AF', '#3B82F6', '#6366F1', '#8B5CF6'][idx % 4];
  };

  const getOuterColor = (componentType, idx) => {
    const colors = {
      'Open Hole': '#F59E0B',      // Amber (opposite of blue)
      'Casing': '#10B981',         // Green (opposite of purple)
      'Annulus': '#14B8A6',        // Teal
      'Formation': '#F97316',      // Orange
    };
    return colors[componentType] || ['#059669', '#10B981', '#14B8A6', '#06B6D4'][idx % 4];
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
    color: getInnerColor(calc.componentType, idx),
    length: calc.bottomDepth - calc.topDepth,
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
    color: getOuterColor(calc.componentType, idx),
    length: calc.bottomDepth - calc.topDepth,
    data: calc
  }));

  return (
    <div className="bg-gradient-to-r from-vida-gray-900 via-vida-gray-800 to-vida-gray-900 rounded-xl shadow-2xl p-6 border-2 border-vida-primary">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-vida-primary" />
          <h3 className="text-lg font-bold text-white">Wellbore Schematic - Detailed Cross-Section</h3>
        </div>
        <div className="text-xs text-vida-gray-300 bg-white bg-opacity-10 px-3 py-1 rounded border border-white border-opacity-20">
          <i className="pi pi-info-circle mr-1 text-vida-primary"></i>
          Hover for details
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* SVG Schematic */}
        <div className="flex-1 bg-white bg-opacity-10 rounded-lg p-4 overflow-x-auto border border-white border-opacity-20 backdrop-blur-sm">
          <svg width={svgWidth} height={svgHeight} className="mx-auto" style={{filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))'}}>
            {/* Title */}
            <text x={svgWidth / 2} y={25} textAnchor="middle" className="text-lg font-bold fill-vida-gray-900">
              Wellbore Cross-Section View
            </text>
            <text x={svgWidth / 2} y={45} textAnchor="middle" className="text-sm fill-vida-gray-600">
              {results.jobInfo.jobCode} - {results.jobInfo.wellNumber}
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

            {/* Outer segments (formation/casing) - HIGH CONTRAST */}
            {outerSegments.map((segment) => {
              const topY = depthScale(segment.topDepth);
              const bottomY = depthScale(segment.bottomDepth);
              const outerRadius = diameterScale(segment.outerDiameter);
              const centerX = margin.left + plotWidth / 2;
              const isHovered = hoveredSegment?.id === segment.id;

              return (
                <g
                  key={segment.id}
                  onMouseEnter={() => setHoveredSegment(segment)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  className="cursor-pointer transition-all"
                >
                  {/* Left side with pattern */}
                  <rect
                    x={centerX - outerRadius}
                    y={topY}
                    width={outerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={isHovered ? 0.95 : 0.75}
                    stroke="#000"
                    strokeWidth={isHovered ? "3" : "2"}
                    strokeOpacity="0.3"
                  />
                  {/* Right side with pattern */}
                  <rect
                    x={centerX}
                    y={topY}
                    width={outerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={isHovered ? 0.95 : 0.75}
                    stroke="#000"
                    strokeWidth={isHovered ? "3" : "2"}
                    strokeOpacity="0.3"
                  />

                  {/* Depth markers */}
                  <line
                    x1={centerX - outerRadius}
                    y1={topY}
                    x2={centerX + outerRadius}
                    y2={topY}
                    stroke="#000"
                    strokeWidth="1.5"
                    strokeOpacity="0.4"
                  />

                  {/* Enhanced Label with more info */}
                  {(bottomY - topY) > 30 && (
                    <>
                      <rect
                        x={centerX + outerRadius + 8}
                        y={(topY + bottomY) / 2 - 22}
                        width={140}
                        height={44}
                        fill="white"
                        fillOpacity="0.95"
                        rx="4"
                        stroke={segment.color}
                        strokeWidth="2"
                      />
                      {/* Component name */}
                      <text
                        x={centerX + outerRadius + 14}
                        y={(topY + bottomY) / 2 - 10}
                        className="text-xs font-bold"
                        fill={segment.color}
                      >
                        {segment.component}
                      </text>
                      {/* Diameter */}
                      <text
                        x={centerX + outerRadius + 14}
                        y={(topY + bottomY) / 2 + 3}
                        className="text-[10px] font-medium"
                        fill="#666"
                      >
                        Hole Ø: {formatNumber(segment.outerDiameter, 2)}"
                      </text>
                      {/* Depth range */}
                      <text
                        x={centerX + outerRadius + 14}
                        y={(topY + bottomY) / 2 + 14}
                        className="text-[9px]"
                        fill="#888"
                      >
                        {formatNumber(segment.topDepth, 0)}-{formatNumber(segment.bottomDepth, 0)} ft
                      </text>
                    </>
                  )}
                  
                  {/* Volume badge for large segments */}
                  {(bottomY - topY) > 60 && (
                    <>
                      <rect
                        x={centerX + outerRadius + 8}
                        y={(topY + bottomY) / 2 + 28}
                        width={70}
                        height={18}
                        fill={segment.color}
                        fillOpacity="0.9"
                        rx="3"
                      />
                      <text
                        x={centerX + outerRadius + 43}
                        y={(topY + bottomY) / 2 + 40}
                        textAnchor="middle"
                        className="text-[10px] font-bold"
                        fill="white"
                      >
                        {formatNumber(segment.volume, 1)} bbl
                      </text>
                    </>
                  )}
                  
                  {/* Small segments - compact label */}
                  {(bottomY - topY) <= 30 && (bottomY - topY) > 15 && (
                    <>
                      <rect
                        x={centerX + outerRadius + 8}
                        y={(topY + bottomY) / 2 - 8}
                        width={100}
                        height={16}
                        fill="white"
                        fillOpacity="0.95"
                        rx="3"
                        stroke={segment.color}
                        strokeWidth="1.5"
                      />
                      <text
                        x={centerX + outerRadius + 12}
                        y={(topY + bottomY) / 2 + 3}
                        className="text-[10px] font-semibold"
                        fill={segment.color}
                      >
                        {segment.component}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Inner segments (pipe/casing) - HIGH CONTRAST OPPOSITE COLORS */}
            {innerSegments.map((segment) => {
              const topY = depthScale(segment.topDepth);
              const bottomY = depthScale(segment.bottomDepth);
              const outerRadius = diameterScale(segment.outerDiameter);
              const innerRadius = diameterScale(segment.innerDiameter);
              const centerX = margin.left + plotWidth / 2;
              const isHovered = hoveredSegment?.id === segment.id;

              return (
                <g
                  key={segment.id}
                  onMouseEnter={() => setHoveredSegment(segment)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  className="cursor-pointer transition-all"
                >
                  {/* Pipe wall - left side with strong border */}
                  <rect
                    x={centerX - outerRadius}
                    y={topY}
                    width={outerRadius - innerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={isHovered ? 1.0 : 0.9}
                    stroke="#000"
                    strokeWidth={isHovered ? "2.5" : "1.5"}
                    strokeOpacity="0.5"
                  />
                  {/* Pipe wall - right side with strong border */}
                  <rect
                    x={centerX + innerRadius}
                    y={topY}
                    width={outerRadius - innerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={isHovered ? 1.0 : 0.9}
                    stroke="#000"
                    strokeWidth={isHovered ? "2.5" : "1.5"}
                    strokeOpacity="0.5"
                  />

                  {/* Inner flow path with gradient */}
                  <defs>
                    <linearGradient id={`flow-${segment.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" style={{stopColor: '#DBEAFE', stopOpacity: 0.8}} />
                      <stop offset="50%" style={{stopColor: '#BFDBFE', stopOpacity: 0.9}} />
                      <stop offset="100%" style={{stopColor: '#DBEAFE', stopOpacity: 0.8}} />
                    </linearGradient>
                  </defs>
                  <rect
                    x={centerX - innerRadius}
                    y={topY}
                    width={innerRadius * 2}
                    height={bottomY - topY}
                    fill={`url(#flow-${segment.id})`}
                    stroke="#2563EB"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />

                  {/* Depth marker at top */}
                  <line
                    x1={centerX - outerRadius}
                    y1={topY}
                    x2={centerX + outerRadius}
                    y2={topY}
                    stroke="#000"
                    strokeWidth="2"
                    strokeOpacity="0.5"
                  />

                  {/* Enhanced Component label on left side with more info */}
                  {(bottomY - topY) > 30 && (
                    <>
                      <rect
                        x={centerX - outerRadius - 148}
                        y={(topY + bottomY) / 2 - 26}
                        width={140}
                        height={52}
                        fill="white"
                        fillOpacity="0.95"
                        rx="4"
                        stroke={segment.color}
                        strokeWidth="2"
                      />
                      {/* Component name */}
                      <text
                        x={centerX - outerRadius - 142}
                        y={(topY + bottomY) / 2 - 12}
                        className="text-xs font-bold"
                        fill={segment.color}
                      >
                        {segment.component}
                      </text>
                      {/* Inner Diameter */}
                      <text
                        x={centerX - outerRadius - 142}
                        y={(topY + bottomY) / 2 + 1}
                        className="text-[10px] font-medium"
                        fill="#666"
                      >
                        ID: {formatNumber(segment.innerDiameter, 3)}"
                      </text>
                      {/* Outer Diameter */}
                      <text
                        x={centerX - outerRadius - 142}
                        y={(topY + bottomY) / 2 + 11}
                        className="text-[10px] font-medium"
                        fill="#666"
                      >
                        OD: {formatNumber(segment.outerDiameter, 3)}"
                      </text>
                      {/* Depth range */}
                      <text
                        x={centerX - outerRadius - 142}
                        y={(topY + bottomY) / 2 + 22}
                        className="text-[9px]"
                        fill="#888"
                      >
                        {formatNumber(segment.topDepth, 0)}-{formatNumber(segment.bottomDepth, 0)} ft
                      </text>
                    </>
                  )}
                  
                  {/* Volume badge for large segments */}
                  {(bottomY - topY) > 60 && (
                    <>
                      <rect
                        x={centerX - outerRadius - 78}
                        y={(topY + bottomY) / 2 + 32}
                        width={70}
                        height={18}
                        fill={segment.color}
                        fillOpacity="0.9"
                        rx="3"
                      />
                      <text
                        x={centerX - outerRadius - 43}
                        y={(topY + bottomY) / 2 + 44}
                        textAnchor="middle"
                        className="text-[10px] font-bold"
                        fill="white"
                      >
                        {formatNumber(segment.volume, 1)} bbl
                      </text>
                    </>
                  )}
                  
                  {/* Small segments - compact label */}
                  {(bottomY - topY) <= 30 && (bottomY - topY) > 15 && (
                    <>
                      <rect
                        x={centerX - outerRadius - 108}
                        y={(topY + bottomY) / 2 - 8}
                        width={100}
                        height={16}
                        fill="white"
                        fillOpacity="0.95"
                        rx="3"
                        stroke={segment.color}
                        strokeWidth="1.5"
                      />
                      <text
                        x={centerX - outerRadius - 104}
                        y={(topY + bottomY) / 2 + 3}
                        className="text-[10px] font-semibold"
                        fill={segment.color}
                      >
                        {segment.component}
                      </text>
                    </>
                  )}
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
          {/* Legend - Dark Theme */}
          <div className="bg-white bg-opacity-10 rounded-lg p-4 border border-white border-opacity-20 backdrop-blur-sm">
            <h4 className="font-bold text-white mb-3 flex items-center pb-2 border-b border-white border-opacity-20">
              <Info className="w-4 h-4 mr-2 text-vida-primary" />
              Color Legend
            </h4>
            <div className="space-y-3 text-sm">
              <div className="border-b border-white border-opacity-20 pb-2">
                <p className="text-xs font-semibold text-vida-primary mb-2">INNER GEOMETRY (Left Labels)</p>
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded border-2 border-white" style={{backgroundColor: '#1E3A8A', opacity: 0.9}}></div>
                    <span className="text-vida-gray-200 font-medium">Casing</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded border-2 border-white" style={{backgroundColor: '#7C3AED', opacity: 0.9}}></div>
                    <span className="text-vida-gray-200 font-medium">Drill Pipe</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded border-2 border-white" style={{backgroundColor: '#DB2777', opacity: 0.9}}></div>
                    <span className="text-vida-gray-200 font-medium">HWDP</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded border-2 border-white" style={{backgroundColor: '#DC2626', opacity: 0.9}}></div>
                    <span className="text-vida-gray-200 font-medium">Drill Collar</span>
                  </div>
                </div>
              </div>
              <div className="border-b border-white border-opacity-20 pb-2">
                <p className="text-xs font-semibold text-vida-primary mb-2">OUTER GEOMETRY (Right Labels)</p>
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded border-2 border-white" style={{backgroundColor: '#F59E0B', opacity: 0.75}}></div>
                    <span className="text-vida-gray-200 font-medium">Open Hole</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded border-2 border-white" style={{backgroundColor: '#10B981', opacity: 0.75}}></div>
                    <span className="text-vida-gray-200 font-medium">Casing/Annulus</span>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-vida-primary mb-2">FLOW PATH</p>
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-blue-400 bg-opacity-30 border-2 border-blue-400 rounded" style={{borderStyle: 'dashed'}}></div>
                  <span className="text-vida-gray-200 font-medium">Inner Flow</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hovered Segment Info - Enhanced */}
          {hoveredSegment && (
            <div 
              className="rounded-lg p-4 border-2 shadow-lg"
              style={{
                backgroundColor: hoveredSegment.type === 'inner' ? '#EFF6FF' : '#ECFDF5',
                borderColor: hoveredSegment.color
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-lg" style={{color: hoveredSegment.color}}>
                  {hoveredSegment.component}
                </h4>
                <span 
                  className="text-xs font-semibold px-2 py-1 rounded"
                  style={{
                    backgroundColor: hoveredSegment.color,
                    color: 'white'
                  }}
                >
                  {hoveredSegment.type === 'inner' ? 'INNER' : 'OUTER'}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="bg-white bg-opacity-60 rounded p-2">
                  <div className="flex justify-between mb-1">
                    <span className="text-vida-gray-600 font-medium">Top Depth:</span>
                    <span className="font-bold text-vida-gray-900">
                      {formatNumber(hoveredSegment.topDepth, 0)} ft
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-vida-gray-600 font-medium">Bottom Depth:</span>
                    <span className="font-bold text-vida-gray-900">
                      {formatNumber(hoveredSegment.bottomDepth, 0)} ft
                    </span>
                  </div>
                  <div className="flex justify-between mt-1 pt-1 border-t border-vida-gray-300">
                    <span className="text-vida-gray-600 font-medium">Length:</span>
                    <span className="font-bold text-vida-primary">
                      {formatNumber(hoveredSegment.length, 0)} ft
                    </span>
                  </div>
                </div>
                
                {hoveredSegment.type === 'inner' && (
                  <div className="bg-white bg-opacity-60 rounded p-2">
                    <div className="flex justify-between mb-1">
                      <span className="text-vida-gray-600 font-medium">Inner Diameter:</span>
                      <span className="font-bold text-vida-gray-900">
                        {formatNumber(hoveredSegment.innerDiameter, 3)}"
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-vida-gray-600 font-medium">Outer Diameter:</span>
                      <span className="font-bold text-vida-gray-900">
                        {formatNumber(hoveredSegment.outerDiameter, 3)}"
                      </span>
                    </div>
                    <div className="flex justify-between mt-1 pt-1 border-t border-vida-gray-300">
                      <span className="text-vida-gray-600 font-medium">Wall Thickness:</span>
                      <span className="font-bold" style={{color: hoveredSegment.color}}>
                        {formatNumber((hoveredSegment.outerDiameter - hoveredSegment.innerDiameter) / 2, 3)}"
                      </span>
                    </div>
                  </div>
                )}
                
                {hoveredSegment.type === 'outer' && (
                  <div className="bg-white bg-opacity-60 rounded p-2">
                    <div className="flex justify-between mb-1">
                      <span className="text-vida-gray-600 font-medium">Hole/Casing ID:</span>
                      <span className="font-bold text-vida-gray-900">
                        {formatNumber(hoveredSegment.outerDiameter, 3)}"
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-vida-gray-600 font-medium">Pipe OD:</span>
                      <span className="font-bold text-vida-gray-900">
                        {formatNumber(hoveredSegment.innerDiameter, 3)}"
                      </span>
                    </div>
                    <div className="flex justify-between mt-1 pt-1 border-t border-vida-gray-300">
                      <span className="text-vida-gray-600 font-medium">Annular Gap:</span>
                      <span className="font-bold" style={{color: hoveredSegment.color}}>
                        {formatNumber((hoveredSegment.outerDiameter - hoveredSegment.innerDiameter) / 2, 3)}"
                      </span>
                    </div>
                  </div>
                )}
                
                <div 
                  className="rounded p-3 mt-2"
                  style={{
                    backgroundColor: hoveredSegment.color,
                    color: 'white'
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Volume:</span>
                    <span className="text-xl font-bold">
                      {formatNumber(hoveredSegment.volume, 2)} bbl
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Summary Stats - Dark Theme */}
          <div className="bg-white bg-opacity-10 rounded-lg p-4 border border-white border-opacity-20 backdrop-blur-sm">
            <h4 className="font-bold text-white mb-3 pb-2 border-b border-white border-opacity-20">Wellbore Stats</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-vida-gray-300">Total Depth:</span>
                <span className="font-bold text-white">{formatNumber(maxDepth, 0)} <span className="text-vida-gray-400">ft</span></span>
              </div>
              <div className="flex justify-between">
                <span className="text-vida-gray-300">Segments:</span>
                <span className="font-bold text-white">
                  {innerSegments.length + outerSegments.length} <span className="text-vida-gray-400">pcs</span>
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white border-opacity-20">
                <span className="text-vida-gray-300">Total Volume:</span>
                <span className="font-bold text-vida-primary">
                  {formatNumber(results.totalCirculatedVolume, 1)} <span className="text-vida-gray-400">bbl</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions - Dark Theme */}
      <div className="mt-4 p-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg backdrop-blur-sm">
        <p className="text-sm text-vida-gray-200">
          <i className="pi pi-info-circle text-vida-primary mr-2"></i>
          <strong className="text-white">Tip:</strong> Hover over segments in the schematic to see detailed information about each section.
        </p>
      </div>
    </div>
  );
}
