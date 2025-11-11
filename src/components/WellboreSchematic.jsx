import React, { useState } from 'react';
import { Layers, Info } from 'lucide-react';
import { formatNumber } from '../utils/calculations';

export default function WellboreSchematic({ results }) {
  const [hoveredSegment, setHoveredSegment] = useState(null);
  const [highlightedComponentType, setHighlightedComponentType] = useState(null);
  const [highlightedSpecialSection, setHighlightedSpecialSection] = useState(null); // 'shoetrack' or 'rathole'

  // Slurry states
  const [slurryStages, setSlurryStages] = useState([]); // Array of {type, name, volume, color, bottomDepth, topDepth, length}
  const [slurryInput, setSlurryInput] = useState({ type: 'Spacer', name: '', volume: '' });
  const [hoveredSlurryStage, setHoveredSlurryStage] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(0);

  // Popup state for click-to-show info
  const [popupInfo, setPopupInfo] = useState(null); // { type: 'segment' | 'slurry', data: object, x: number, y: number }

  // Handle click on segment or slurry
  const handleElementClick = (e, type, data) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setPopupInfo({
      type,
      data,
      x: e.clientX,
      y: e.clientY
    });
  };

  // Close popup
  const closePopup = () => {
    setPopupInfo(null);
  };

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

  // Calculate min/max diameters from raw data for perspective sizing
  const allInnerDiameters = results.innerCalculations.flatMap(c => [c.innerDiameter, c.outerDiameter]);
  const allOuterDiameters = results.outerCalculations.flatMap(c => [
    c.holeDiameter || c.prevCasingID || 0,
    c.currentPipeOD || 0
  ]);
  const allDiameters = [...allInnerDiameters, ...allOuterDiameters].filter(d => d > 0);
  const minDiameter = Math.min(...allDiameters);
  const maxDiameter = Math.max(...allDiameters);
  
  // Enhanced diameter scale with perspective - maps diameter to pixel width
  // Uses a wider range (20-120 pixels) for better visual distinction
  const diameterScale = (diameter) => {
    if (maxDiameter === minDiameter) return 50; // fallback
    // Linear interpolation between min and max visual widths
    const minWidth = 20;
    const maxWidth = 120;
    return minWidth + ((diameter - minDiameter) / (maxDiameter - minDiameter)) * (maxWidth - minWidth);
  };

  // Enhanced color schemes with high contrast and distinct colors per section
  const getInnerColor = (componentType, idx) => {
    const colors = {
      'Casing': '#1E3A8A',        // Deep Blue
      'Drill Pipe': '#7C3AED',    // Purple
      'HWDP': '#DB2777',          // Pink/Magenta
      'Drill Collar': '#DC2626',  // Red
      'BHA': '#EA580C',           // Orange
      'Tubing': '#0891B2',        // Cyan
    };
    // Fallback with more distinct colors if component type not found
    const fallbackColors = [
      '#1E40AF', // Blue
      '#7C3AED', // Purple  
      '#DB2777', // Pink
      '#DC2626', // Red
      '#EA580C', // Orange
      '#0891B2', // Cyan
      '#059669', // Green
      '#8B5CF6'  // Violet
    ];
    return colors[componentType] || fallbackColors[idx % fallbackColors.length];
  };

  const getOuterColor = (componentType, idx) => {
    const colors = {
      'Open Hole': '#F59E0B',      // Amber
      'Casing': '#10B981',         // Emerald Green
      'Annulus': '#14B8A6',        // Teal
      'Formation': '#F97316',      // Orange
      'Liner': '#84CC16',          // Lime
    };
    // Fallback with more distinct colors if component type not found
    const fallbackColors = [
      '#F59E0B', // Amber
      '#10B981', // Emerald
      '#14B8A6', // Teal
      '#F97316', // Orange
      '#84CC16', // Lime
      '#06B6D4', // Cyan
      '#22C55E', // Green
      '#FCD34D'  // Yellow
    ];
    return colors[componentType] || fallbackColors[idx % fallbackColors.length];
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
    shoeTrackVolume: calc.shoeTrackVolume || 0,
    shoeTrackLength: calc.shoeTrackLength || 0,
    hasShoeTrack: calc.componentType === 'Casing' && (calc.shoeTrackLength > 0 || calc.shoeTrackVolume > 0),
    data: calc
  }));

  const outerSegments = results.outerCalculations.map((calc, idx) => {
    const segment = {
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
      ratholeLength: calc.ratholeLength || 0,
      hasRathole: calc.componentType === 'Open Hole' && calc.ratholeLength > 0,
      data: calc
    };
    
    return segment;
  });

  // Dynamically extract unique component types from actual data
  const uniqueInnerComponents = [...new Set(innerSegments.map(s => s.component))];
  const uniqueOuterComponents = [...new Set(outerSegments.map(s => s.component))];
  
  // Check if special sections exist
  const hasShoeTrack = innerSegments.some(s => s.hasShoeTrack);
  const hasRathole = outerSegments.some(s => s.hasRathole);

  // Fixed colors for each slurry type
  const slurryTypeColors = {
    'Spacer': '#10B981',      // Emerald Green
    'Cement': '#8B4513',      // SaddleBrown
    'Fluid Displacement': '#3B82F6', // Blue
    'Mud': '#92400E'          // Dark Brown
  };

  const getSlurryColor = (type) => {
    return slurryTypeColors[type] || '#808080'; // Default gray if type not found
  };

  // Calculate slurry positions based on bottom-up filling in annulus
  // Newest slurries go on bottom, pushing older ones up
  const calculateSlurryPositions = (stages) => {
    if (!stages || stages.length === 0) return [];

    // Sort outer segments by depth (bottom to top)
    const sortedOuterSegments = [...outerSegments].sort((a, b) => b.bottomDepth - a.bottomDepth);

    const stagesWithPositions = [];

    // Start from the deepest point
    let currentDepth = maxDepth;

    // Process stages in REVERSE order (newest first, they go on bottom)
    for (let stageIdx = stages.length - 1; stageIdx >= 0; stageIdx--) {
      const stage = stages[stageIdx];
      let stageVolume = stage.volume;
      const stageBottomDepth = currentDepth;
      let segmentIndex = 0;

      // Fill upward through segments
      while (stageVolume > 0.001 && segmentIndex < sortedOuterSegments.length) {
        const segment = sortedOuterSegments[segmentIndex];

        // Calculate capacity per foot for this segment
        const outerDiameterSq = Math.pow(segment.outerDiameter / 12, 2); // Convert to feet
        const innerDiameterSq = Math.pow(segment.innerDiameter / 12, 2);
        const annularArea = Math.PI / 4 * (outerDiameterSq - innerDiameterSq); // sq ft
        const capacityPerFoot = annularArea / 5.615; // bbl/ft (convert cu ft to bbl)

        // Determine how much of this segment we can fill
        const segmentTop = segment.topDepth;
        const segmentBottom = segment.bottomDepth;

        // Available height in this segment (from current depth upward)
        const availableHeight = Math.min(currentDepth, segmentBottom) - segmentTop;

        if (availableHeight <= 0) {
          segmentIndex++;
          continue;
        }

        const segmentCapacity = capacityPerFoot * availableHeight;

        if (stageVolume <= segmentCapacity) {
          // This segment can hold the remaining volume
          const heightUsed = stageVolume / capacityPerFoot;
          currentDepth = currentDepth - heightUsed;
          stageVolume = 0;
        } else {
          // Fill this segment completely and move to next
          currentDepth = segmentTop;
          stageVolume -= segmentCapacity;
          segmentIndex++;
        }
      }

      const stageTopDepth = currentDepth;
      const stageLength = stageBottomDepth - stageTopDepth;

      // Store at the beginning so final array is in original order
      stagesWithPositions.unshift({
        ...stage,
        bottomDepth: stageBottomDepth,
        topDepth: stageTopDepth,
        length: stageLength,
        color: stage.color || getSlurryColor(stage.type, stageIdx)
      });
    }

    return stagesWithPositions;
  };

  // Add slurry handler with animation
  const handleAddSlurry = () => {
    const type = slurryInput.type;
    const name = slurryInput.name.trim();
    const volume = parseFloat(slurryInput.volume);

    if (!type || !volume || volume <= 0) {
      alert('Please enter valid slurry type and volume');
      return;
    }

    if (!name) {
      alert('Please enter a slurry name');
      return;
    }

    // Start animation
    setIsAnimating(true);
    setAnimationProgress(0);

    // Animate progress from 0 to 100 over 2 seconds
    const animationDuration = 2000; // 2 seconds
    const frameRate = 60; // 60 fps
    const totalFrames = (animationDuration / 1000) * frameRate;
    let currentFrame = 0;

    const animationInterval = setInterval(() => {
      currentFrame++;
      const progress = (currentFrame / totalFrames) * 100;
      setAnimationProgress(progress);

      if (currentFrame >= totalFrames) {
        clearInterval(animationInterval);
        setIsAnimating(false);
        setAnimationProgress(0);

        // After animation completes, update the slurry stages
        // Check if the last stage has the same type AND name (consecutive same slurry)
        const lastStageIndex = slurryStages.length - 1;
        const lastStage = slurryStages[lastStageIndex];
        const isSameSlurry = lastStage && lastStage.type === type && lastStage.name === name;

        if (isSameSlurry) {
          // Add volume to the last (most recent) stage with same type and name
          const updatedStages = [...slurryStages];
          updatedStages[lastStageIndex] = {
            ...updatedStages[lastStageIndex],
            volume: updatedStages[lastStageIndex].volume + volume
          };
          setSlurryStages(updatedStages);
        } else {
          // Create new stage (different slurry or non-consecutive)
          const newStage = {
            type,
            name,
            volume,
            color: getSlurryColor(type)
          };
          setSlurryStages([...slurryStages, newStage]);
        }

        // Clear volume input but keep type and name
        setSlurryInput({ ...slurryInput, volume: '' });
      }
    }, 1000 / frameRate);
  };

  // Clear all slurries
  const handleClearSlurries = () => {
    setSlurryStages([]);
    setSlurryInput({ type: 'Spacer', name: '', volume: '' });
  };

  // Calculate positions for all stages
  const slurryStagesWithPositions = calculateSlurryPositions(slurryStages);

  return (
    <div className="bg-gradient-to-r from-vida-gray-900 via-vida-gray-800 to-vida-gray-900 rounded-xl shadow-2xl p-6 border-2 border-vida-primary">
      <style>
        {`
          @keyframes slurryFill {
            0% {
              opacity: 0;
              transform: translateY(10px);
            }
            100% {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes slurryGlow {
            0%, 100% {
              filter: drop-shadow(0 0 4px currentColor);
            }
            50% {
              filter: drop-shadow(0 0 8px currentColor);
            }
          }
        `}
      </style>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-vida-primary" />
          <h3 className="text-lg font-bold text-white">Wellbore Schematic - Detailed Cross-Section</h3>
        </div>
        <div className="text-xs text-vida-gray-300 bg-white bg-opacity-10 px-3 py-1 rounded border border-white border-opacity-20">
          <i className="pi pi-info-circle mr-1 text-vida-primary"></i>
          Hover for details
        </div>
      </div>

      {/* Top Control Bar - Slurry Input and Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Slurry Input Form - 2/3 width */}
        <div className="lg:col-span-2 bg-gradient-to-br from-vida-primary to-vida-secondary rounded-lg p-4 border-2 border-vida-primary shadow-lg">
          <h4 className="font-bold text-white mb-3 flex items-center">
            <i className="pi pi-plus-circle mr-2"></i>
            Add Slurry to Annulus
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-semibold text-white mb-1 block">
                Slurry Type
              </label>
              <select
                value={slurryInput.type}
                onChange={(e) => setSlurryInput({ ...slurryInput, type: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded border-2 border-white border-opacity-30 bg-white bg-opacity-20 text-white focus:border-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  backgroundImage: `linear-gradient(45deg, transparent, ${getSlurryColor(slurryInput.type)}30)`
                }}
              >
                <option value="Spacer" style={{backgroundColor: '#1e293b', color: 'white'}}>Spacer</option>
                <option value="Cement" style={{backgroundColor: '#1e293b', color: 'white'}}>Cement</option>
                <option value="Fluid Displacement" style={{backgroundColor: '#1e293b', color: 'white'}}>Fluid Displacement</option>
                <option value="Mud" style={{backgroundColor: '#1e293b', color: 'white'}}>Mud</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-white mb-1 block">
                Slurry Name
              </label>
              <input
                type="text"
                value={slurryInput.name}
                onChange={(e) => setSlurryInput({ ...slurryInput, name: e.target.value })}
                placeholder="e.g., Lead, Tail"
                className="w-full px-3 py-2 text-sm rounded border-2 border-white border-opacity-30 bg-white bg-opacity-20 text-white placeholder-gray-300 focus:border-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-white mb-1 block">
                Volume (bbl)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={slurryInput.volume}
                onChange={(e) => setSlurryInput({ ...slurryInput, volume: e.target.value })}
                placeholder="Volume"
                className="w-full px-3 py-2 text-sm rounded border-2 border-white border-opacity-30 bg-white bg-opacity-20 text-white placeholder-gray-300 focus:border-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                onKeyPress={(e) => e.key === 'Enter' && handleAddSlurry()}
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={handleAddSlurry}
                disabled={isAnimating}
                className="flex-1 bg-white text-vida-primary font-bold py-2 px-4 rounded hover:bg-opacity-90 transition-all text-sm shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAnimating ? (
                  <>
                    <i className="pi pi-spin pi-spinner mr-1"></i>
                    Pumping...
                  </>
                ) : (
                  <>
                    <i className="pi pi-check mr-1"></i>
                    Add
                  </>
                )}
              </button>
              <button
                onClick={handleClearSlurries}
                className="bg-red-500 text-white font-bold py-2 px-3 rounded hover:bg-red-600 transition-all text-sm shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={slurryStages.length === 0 || isAnimating}
                title="Clear all slurries"
              >
                <i className="pi pi-trash"></i>
              </button>
            </div>
          </div>

          {/* Animation progress bar */}
          {isAnimating && (
            <div className="mt-3">
              <div className="bg-white bg-opacity-20 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full transition-all duration-100 rounded-full"
                  style={{
                    width: `${animationProgress}%`,
                    backgroundColor: getSlurryColor(slurryInput.type)
                  }}
                />
              </div>
              <p className="text-xs text-white text-center mt-1">
                {animationProgress <= 30 && 'Pumping down...'}
                {animationProgress > 30 && animationProgress <= 50 && 'Turning at bottom...'}
                {animationProgress > 50 && 'Rising in annulus...'}
              </p>
            </div>
          )}
        </div>

        {/* Wellbore Stats - 1/3 width */}
        <div className="bg-white bg-opacity-10 rounded-lg p-4 border border-white border-opacity-20 backdrop-blur-sm">
          <h4 className="font-bold text-white mb-3 pb-2 border-b border-white border-opacity-20 flex items-center">
            <i className="pi pi-chart-bar mr-2 text-vida-primary"></i>
            Wellbore Stats
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-vida-gray-300">Total Depth:</span>
              <span className="font-bold text-white text-lg">{formatNumber(maxDepth, 0)} <span className="text-vida-gray-400 text-xs">ft</span></span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-vida-gray-300">Segments:</span>
              <span className="font-bold text-white">
                {innerSegments.length + outerSegments.length} <span className="text-vida-gray-400">pcs</span>
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-white border-opacity-20">
              <span className="text-vida-gray-300">Total Volume:</span>
              <span className="font-bold text-vida-primary text-lg">
                {formatNumber(results.totalCirculatedVolume, 1)} <span className="text-vida-gray-400 text-xs">bbl</span>
              </span>
            </div>
            {slurryStagesWithPositions.length > 0 && (
              <div className="flex justify-between items-center pt-2 border-t border-white border-opacity-20">
                <span className="text-vida-gray-300">Slurry Stages:</span>
                <span className="font-bold text-white">
                  {slurryStagesWithPositions.length} <span className="text-vida-gray-400">stages</span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content - Schematic + Legend */}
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
              const isHighlighted = highlightedComponentType === segment.component;

              return (
                <g
                  key={segment.id}
                  onMouseEnter={() => setHoveredSegment(segment)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={(e) => handleElementClick(e, 'segment', segment)}
                  className="cursor-pointer transition-all"
                >
                  {/* Left side with pattern */}
                  <rect
                    x={centerX - outerRadius}
                    y={topY}
                    width={outerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={(isHovered || isHighlighted) ? 0.95 : 0.8}
                    stroke={isHighlighted ? "#FFD700" : "#1a1a1a"}
                    strokeWidth={(isHovered || isHighlighted) ? "4" : "2.5"}
                    strokeOpacity={isHighlighted ? "1" : "0.6"}
                  />
                  {/* Right side with pattern */}
                  <rect
                    x={centerX}
                    y={topY}
                    width={outerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={(isHovered || isHighlighted) ? 0.95 : 0.8}
                    stroke={isHighlighted ? "#FFD700" : "#1a1a1a"}
                    strokeWidth={(isHovered || isHighlighted) ? "4" : "2.5"}
                    strokeOpacity={isHighlighted ? "1" : "0.6"}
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
                  
                  {/* Rathole Indicator - if present */}
                  {segment.hasRathole && segment.ratholeLength > 0 && (
                    <>
                      {/* Calculate rathole position at bottom */}
                      {(() => {
                        const ratholeDepth = segment.ratholeLength;
                        const ratholeY = depthScale(segment.bottomDepth - ratholeDepth);
                        const isRatholeHighlighted = highlightedSpecialSection === 'rathole';
                        
                        console.log('RENDERING RATHOLE:', {
                          segmentId: segment.id,
                          ratholeDepth,
                          bottomDepth: segment.bottomDepth,
                          ratholeY,
                          bottomY,
                          height: bottomY - ratholeY
                        });
                        
                        return (
                          <g>
                            {/* Rathole section - distinctive cross-hatch pattern */}
                            <defs>
                              <pattern id={`rathole-pattern-${segment.id}`} patternUnits="userSpaceOnUse" width="8" height="8">
                                <path d="M0,8 l8,-8 M-2,2 l4,-4 M6,10 l4,-4" stroke="#78350F" strokeWidth="1" />
                              </pattern>
                            </defs>
                            
                            <rect
                              x={centerX - outerRadius}
                              y={ratholeY}
                              width={outerRadius * 2}
                              height={bottomY - ratholeY}
                              fill={`url(#rathole-pattern-${segment.id})`}
                              fillOpacity={isRatholeHighlighted ? 0.9 : 0.6}
                              stroke={isRatholeHighlighted ? "#FFD700" : "#92400E"}
                              strokeWidth={isRatholeHighlighted ? "5" : "2.5"}
                              strokeDasharray="5 3"
                            />
                            
                            {/* Rathole separator line */}
                            <line
                              x1={centerX - outerRadius - 5}
                              y1={ratholeY}
                              x2={centerX + outerRadius + 5}
                              y2={ratholeY}
                              stroke={isRatholeHighlighted ? "#FFD700" : "#92400E"}
                              strokeWidth={isRatholeHighlighted ? "5" : "3"}
                              strokeDasharray="8 4"
                            />
                            
                            {/* Rathole label */}
                            {(bottomY - ratholeY) > 15 && (
                              <>
                                <rect
                                  x={centerX - 30}
                                  y={(ratholeY + bottomY) / 2 - 8}
                                  width={60}
                                  height={16}
                                  fill="#92400E"
                                  fillOpacity="0.95"
                                  rx="3"
                                />
                                <text
                                  x={centerX}
                                  y={(ratholeY + bottomY) / 2 + 3}
                                  textAnchor="middle"
                                  className="text-[9px] font-bold"
                                  fill="white"
                                >
                                  RATHOLE
                                </text>
                              </>
                            )}
                          </g>
                        );
                      })()}
                    </>
                  )}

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

            {/* Animation: Slurry flowing from surface through inner string to annulus */}
            {isAnimating && animationProgress > 0 && (
              <g className="slurry-animation">
                {(() => {
                  const centerX = margin.left + plotWidth / 2;
                  const surfaceY = margin.top;
                  const totalDepth = maxDepth;
                  const currentColor = getSlurryColor(slurryInput.type);

                  // Animation phases:
                  // 0-30%: Down the inner string
                  // 30-50%: At bottom, turning
                  // 50-100%: Up through annulus

                  // Phase 1: Down inner string (0-30%)
                  if (animationProgress <= 30) {
                    const phaseProgress = animationProgress / 30;
                    const currentDepth = totalDepth * phaseProgress;
                    const currentY = depthScale(currentDepth);

                    // Find which inner segment we're in
                    const currentSegment = innerSegments.find(seg =>
                      currentDepth >= seg.topDepth && currentDepth <= seg.bottomDepth
                    ) || innerSegments[innerSegments.length - 1];

                    const innerRadius = currentSegment ? diameterScale(currentSegment.innerDiameter) : 20;

                    return (
                      <g>
                        {/* Flowing particles in inner string */}
                        {[0, 1, 2, 3, 4].map(i => {
                          const particleY = surfaceY + (currentY - surfaceY) * (1 - i * 0.15);
                          if (particleY > currentY) return null;
                          return (
                            <g key={`particle-down-${i}`}>
                              <circle
                                cx={centerX}
                                cy={particleY}
                                r={innerRadius * 0.6}
                                fill={currentColor}
                                fillOpacity={0.8 - i * 0.15}
                              />
                              <circle
                                cx={centerX}
                                cy={particleY}
                                r={innerRadius * 0.3}
                                fill="white"
                                fillOpacity={0.4}
                              />
                            </g>
                          );
                        })}
                        {/* Arrow indicator at surface */}
                        <g>
                          <polygon
                            points={`${centerX},${surfaceY - 10} ${centerX - 8},${surfaceY - 20} ${centerX + 8},${surfaceY - 20}`}
                            fill={currentColor}
                            opacity="0.9"
                          />
                          <text
                            x={centerX}
                            y={surfaceY - 25}
                            textAnchor="middle"
                            className="text-xs font-bold"
                            fill={currentColor}
                          >
                            Pumping {slurryInput.name || slurryInput.type}
                          </text>
                        </g>
                      </g>
                    );
                  }

                  // Phase 2: At bottom, turning (30-50%)
                  if (animationProgress <= 50) {
                    const phaseProgress = (animationProgress - 30) / 20;
                    const bottomY = depthScale(totalDepth);
                    const lastInnerSegment = innerSegments[innerSegments.length - 1];
                    const lastOuterSegment = outerSegments[outerSegments.length - 1];
                    const innerRadius = lastInnerSegment ? diameterScale(lastInnerSegment.innerDiameter) : 20;
                    const outerRadius = lastOuterSegment ? diameterScale(lastOuterSegment.outerDiameter) : 60;

                    return (
                      <g>
                        {/* Turning indicator at bottom */}
                        <circle
                          cx={centerX}
                          cy={bottomY}
                          r={outerRadius * 0.8}
                          fill={currentColor}
                          fillOpacity={0.3 + phaseProgress * 0.3}
                          stroke={currentColor}
                          strokeWidth="3"
                        />
                        <path
                          d={`M ${centerX - innerRadius},${bottomY - 10} Q ${centerX},${bottomY + 10} ${centerX + (outerRadius - innerRadius)},${bottomY - 10}`}
                          stroke={currentColor}
                          strokeWidth="4"
                          fill="none"
                          strokeDasharray="8 4"
                          opacity={phaseProgress}
                        />
                        <text
                          x={centerX}
                          y={bottomY + 20}
                          textAnchor="middle"
                          className="text-xs font-bold"
                          fill={currentColor}
                        >
                          Entering Annulus
                        </text>
                      </g>
                    );
                  }

                  // Phase 3: Up through annulus (50-100%)
                  const phaseProgress = (animationProgress - 50) / 50;
                  const annulusHeight = totalDepth * phaseProgress;
                  const annulusTopDepth = totalDepth - annulusHeight;
                  const annulusTopY = depthScale(annulusTopDepth);
                  const bottomY = depthScale(totalDepth);

                  // Find relevant outer segments for the filled annulus
                  const filledSegments = outerSegments.filter(seg =>
                    seg.bottomDepth >= annulusTopDepth
                  );

                  return (
                    <g>
                      {/* Fill annulus from bottom up */}
                      {filledSegments.map((segment, segIdx) => {
                        const segTopY = Math.max(depthScale(segment.topDepth), annulusTopY);
                        const segBottomY = Math.min(depthScale(segment.bottomDepth), bottomY);

                        if (segBottomY <= segTopY) return null;

                        const outerRadius = diameterScale(segment.outerDiameter);
                        const innerRadius = diameterScale(segment.innerDiameter);

                        return (
                          <g key={`anim-seg-${segIdx}`}>
                            <rect
                              x={centerX - outerRadius}
                              y={segTopY}
                              width={outerRadius - innerRadius}
                              height={segBottomY - segTopY}
                              fill={currentColor}
                              fillOpacity={0.7}
                            />
                            <rect
                              x={centerX + innerRadius}
                              y={segTopY}
                              width={outerRadius - innerRadius}
                              height={segBottomY - segTopY}
                              fill={currentColor}
                              fillOpacity={0.7}
                            />
                          </g>
                        );
                      })}

                      {/* Rising indicator */}
                      <line
                        x1={margin.left}
                        y1={annulusTopY}
                        x2={margin.left + plotWidth}
                        y2={annulusTopY}
                        stroke={currentColor}
                        strokeWidth="4"
                        strokeDasharray="8 4"
                        opacity="0.9"
                      />
                      <text
                        x={margin.left + plotWidth + 10}
                        y={annulusTopY + 4}
                        className="text-sm font-bold"
                        fill={currentColor}
                      >
                        Rising: {formatNumber(annulusTopDepth, 0)} ft
                      </text>

                      {/* Flowing particles in annulus */}
                      {[0, 1, 2].map(i => {
                        const particleDepth = totalDepth - annulusHeight * (0.8 - i * 0.2);
                        const particleY = depthScale(particleDepth);

                        const particleSegment = outerSegments.find(seg =>
                          particleDepth >= seg.topDepth && particleDepth <= seg.bottomDepth
                        );

                        if (!particleSegment) return null;

                        const outerRadius = diameterScale(particleSegment.outerDiameter);
                        const innerRadius = diameterScale(particleSegment.innerDiameter);
                        const annulusWidth = outerRadius - innerRadius;

                        return (
                          <g key={`particle-up-${i}`}>
                            <circle
                              cx={centerX + innerRadius + annulusWidth / 2}
                              cy={particleY}
                              r={annulusWidth * 0.4}
                              fill="white"
                              fillOpacity={0.6 - i * 0.15}
                            />
                          </g>
                        );
                      })}
                    </g>
                  );
                })()}
              </g>
            )}

            {/* Slurry overlay - rendered on top of outer segments */}
            {slurryStagesWithPositions.map((stage, idx) => {
              const topY = depthScale(stage.topDepth);
              const bottomY = depthScale(stage.bottomDepth);
              const centerX = margin.left + plotWidth / 2;
              const isHovered = hoveredSlurryStage === idx;

              // Find the relevant outer segments to determine width at each point
              const stageSegments = outerSegments.filter(seg =>
                seg.topDepth < stage.bottomDepth && seg.bottomDepth > stage.topDepth
              );

              return (
                <g
                  key={`slurry-${idx}`}
                  onMouseEnter={() => setHoveredSlurryStage(idx)}
                  onMouseLeave={() => setHoveredSlurryStage(null)}
                  onClick={(e) => handleElementClick(e, 'slurry', { ...stage, stageIndex: idx })}
                  className="cursor-pointer"
                  style={{
                    transition: 'all 0.5s ease-in-out',
                    animation: 'slurryFill 1s ease-out',
                    filter: isHovered ? `drop-shadow(0 0 8px ${stage.color})` : 'none'
                  }}
                >
                  {/* Render slurry fill for each outer segment it spans */}
                  {stageSegments.map((segment, segIdx) => {
                    const segTopY = Math.max(depthScale(segment.topDepth), topY);
                    const segBottomY = Math.min(depthScale(segment.bottomDepth), bottomY);

                    if (segBottomY <= segTopY) return null;

                    const outerRadius = diameterScale(segment.outerDiameter);
                    const innerRadius = diameterScale(segment.innerDiameter);

                    return (
                      <g key={`slurry-seg-${idx}-${segIdx}`}>
                        {/* Left side slurry fill - more opaque and prominent */}
                        <rect
                          x={centerX - outerRadius}
                          y={segTopY}
                          width={outerRadius - innerRadius}
                          height={segBottomY - segTopY}
                          fill={stage.color}
                          fillOpacity={isHovered ? 0.95 : 0.85}
                          stroke={isHovered ? '#FFD700' : 'white'}
                          strokeWidth={isHovered ? '4' : '2'}
                          strokeOpacity="1"
                          style={{
                            transition: 'all 0.3s ease'
                          }}
                        />
                        {/* Right side slurry fill - more opaque and prominent */}
                        <rect
                          x={centerX + innerRadius}
                          y={segTopY}
                          width={outerRadius - innerRadius}
                          height={segBottomY - segTopY}
                          fill={stage.color}
                          fillOpacity={isHovered ? 0.95 : 0.85}
                          stroke={isHovered ? '#FFD700' : 'white'}
                          strokeWidth={isHovered ? '4' : '2'}
                          strokeOpacity="1"
                          style={{
                            transition: 'all 0.3s ease'
                          }}
                        />
                        {/* Add diagonal stripes pattern for better visibility */}
                        <defs>
                          <pattern id={`slurry-pattern-${idx}`} patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
                            <line x1="0" y1="0" x2="0" y2="8" stroke="white" strokeWidth="1.5" strokeOpacity="0.4" />
                          </pattern>
                        </defs>
                        <rect
                          x={centerX - outerRadius}
                          y={segTopY}
                          width={outerRadius - innerRadius}
                          height={segBottomY - segTopY}
                          fill={`url(#slurry-pattern-${idx})`}
                        />
                        <rect
                          x={centerX + innerRadius}
                          y={segTopY}
                          width={outerRadius - innerRadius}
                          height={segBottomY - segTopY}
                          fill={`url(#slurry-pattern-${idx})`}
                        />
                      </g>
                    );
                  })}

                  {/* No labels on schematic - all data shown in side panel */}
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
              const isHighlighted = highlightedComponentType === segment.component;

              return (
                <g
                  key={segment.id}
                  onMouseEnter={() => setHoveredSegment(segment)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={(e) => handleElementClick(e, 'segment', segment)}
                  className="cursor-pointer transition-all"
                >
                  {/* Pipe wall - left side with strong border */}
                  <rect
                    x={centerX - outerRadius}
                    y={topY}
                    width={outerRadius - innerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={(isHovered || isHighlighted) ? 1.0 : 0.95}
                    stroke={isHighlighted ? "#FFD700" : "#1a1a1a"}
                    strokeWidth={(isHovered || isHighlighted) ? "4" : "2"}
                    strokeOpacity={isHighlighted ? "1" : "0.7"}
                  />
                  {/* Pipe wall - right side with strong border */}
                  <rect
                    x={centerX + innerRadius}
                    y={topY}
                    width={outerRadius - innerRadius}
                    height={bottomY - topY}
                    fill={segment.color}
                    fillOpacity={(isHovered || isHighlighted) ? 1.0 : 0.95}
                    stroke={isHighlighted ? "#FFD700" : "#1a1a1a"}
                    strokeWidth={(isHovered || isHighlighted) ? "4" : "2"}
                    strokeOpacity={isHighlighted ? "1" : "0.7"}
                  />
                  
                  {/* OD boundary indicator - outer edge */}
                  <line
                    x1={centerX - outerRadius}
                    y1={topY}
                    x2={centerX - outerRadius}
                    y2={bottomY}
                    stroke="#DC2626"
                    strokeWidth="2"
                    strokeOpacity="0.8"
                  />
                  <line
                    x1={centerX + outerRadius}
                    y1={topY}
                    x2={centerX + outerRadius}
                    y2={bottomY}
                    stroke="#DC2626"
                    strokeWidth="2"
                    strokeOpacity="0.8"
                  />
                  
                  {/* ID boundary indicator - inner edge */}
                  <line
                    x1={centerX - innerRadius}
                    y1={topY}
                    x2={centerX - innerRadius}
                    y2={bottomY}
                    stroke="#2563EB"
                    strokeWidth="2"
                    strokeOpacity="0.8"
                  />
                  <line
                    x1={centerX + innerRadius}
                    y1={topY}
                    x2={centerX + innerRadius}
                    y2={bottomY}
                    stroke="#2563EB"
                    strokeWidth="2"
                    strokeOpacity="0.8"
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
                  
                  {/* Shoe Track Indicator - if present */}
                  {segment.hasShoeTrack && segment.shoeTrackLength > 0 && (
                    <>
                      {/* Calculate shoe track position at bottom */}
                      {(() => {
                        const shoeTrackDepth = segment.shoeTrackLength;
                        const shoeTrackY = depthScale(segment.bottomDepth - shoeTrackDepth);
                        const isShoeTrackHighlighted = highlightedSpecialSection === 'shoetrack';
                        
                        return (
                          <g>
                            {/* Shoe track section - distinctive pattern */}
                            <rect
                              x={centerX - innerRadius}
                              y={shoeTrackY}
                              width={innerRadius * 2}
                              height={bottomY - shoeTrackY}
                              fill="#FCD34D"
                              fillOpacity={isShoeTrackHighlighted ? 0.95 : 0.7}
                              stroke={isShoeTrackHighlighted ? "#FFD700" : "#F59E0B"}
                              strokeWidth={isShoeTrackHighlighted ? "4" : "2"}
                              strokeDasharray="4 2"
                            />
                            
                            {/* Shoe track separator line */}
                            <line
                              x1={centerX - outerRadius - 5}
                              y1={shoeTrackY}
                              x2={centerX + outerRadius + 5}
                              y2={shoeTrackY}
                              stroke={isShoeTrackHighlighted ? "#FFD700" : "#F59E0B"}
                              strokeWidth={isShoeTrackHighlighted ? "4" : "2.5"}
                              strokeDasharray="6 3"
                            />
                            
                            {/* Shoe track label */}
                            {(bottomY - shoeTrackY) > 15 && (
                              <>
                                <rect
                                  x={centerX - 35}
                                  y={(shoeTrackY + bottomY) / 2 - 8}
                                  width={70}
                                  height={16}
                                  fill="#F59E0B"
                                  fillOpacity="0.95"
                                  rx="3"
                                />
                                <text
                                  x={centerX}
                                  y={(shoeTrackY + bottomY) / 2 + 3}
                                  textAnchor="middle"
                                  className="text-[9px] font-bold"
                                  fill="white"
                                >
                                  SHOE TRACK
                                </text>
                              </>
                            )}
                          </g>
                        );
                      })()}
                    </>
                  )}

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

            {/* Diameter dimension lines for key sections - shows perspective sizing */}
            {(() => {
              // Smart selection: pick segments that are large enough and well-spaced
              const minSegmentHeight = 50; // minimum visual height in pixels
              const minSpacing = 80; // minimum spacing between dimension lines in pixels
              const centerX = margin.left + plotWidth / 2;

              // Select inner segments with spacing
              const selectedInnerSegments = [];
              let lastInnerY = -Infinity;

              for (const segment of innerSegments) {
                const topY = depthScale(segment.topDepth);
                const bottomY = depthScale(segment.bottomDepth);
                const midY = (topY + bottomY) / 2;
                const height = bottomY - topY;

                if (height > minSegmentHeight && (midY - lastInnerY) > minSpacing) {
                  selectedInnerSegments.push(segment);
                  lastInnerY = midY;
                  if (selectedInnerSegments.length >= 2) break; // limit to 2
                }
              }

              // Select outer segments with spacing (avoid inner segment positions)
              const selectedOuterSegments = [];
              let lastOuterY = -Infinity;
              const usedYPositions = selectedInnerSegments.map(seg =>
                (depthScale(seg.topDepth) + depthScale(seg.bottomDepth)) / 2
              );

              for (const segment of outerSegments) {
                const topY = depthScale(segment.topDepth);
                const bottomY = depthScale(segment.bottomDepth);
                const midY = (topY + bottomY) / 2;
                const height = bottomY - topY;

                // Check if this position conflicts with any inner segment dimension
                const tooCloseToInner = usedYPositions.some(y => Math.abs(midY - y) < minSpacing);

                if (height > minSegmentHeight && (midY - lastOuterY) > minSpacing && !tooCloseToInner) {
                  selectedOuterSegments.push(segment);
                  lastOuterY = midY;
                  if (selectedOuterSegments.length >= 2) break; // limit to 2
                }
              }

              return (
                <>
                  {/* Inner segment dimensions */}
                  {selectedInnerSegments.map((segment) => {
                    const midY = (depthScale(segment.topDepth) + depthScale(segment.bottomDepth)) / 2;
                    const outerRadius = diameterScale(segment.outerDiameter);
                    const innerRadius = diameterScale(segment.innerDiameter);

                    return (
                      <g key={`dim-${segment.id}`}>
                        {/* OD dimension line */}
                        <line
                          x1={centerX - outerRadius}
                          y1={midY - 20}
                          x2={centerX + outerRadius}
                          y2={midY - 20}
                          stroke="#DC2626"
                          strokeWidth="2"
                          markerStart="url(#arrowStartRed)"
                          markerEnd="url(#arrowEndRed)"
                        />
                        <text
                          x={centerX}
                          y={midY - 24}
                          textAnchor="middle"
                          className="text-[10px] font-bold fill-red-600"
                        >
                          OD: {formatNumber(segment.outerDiameter, 2)}"
                        </text>

                        {/* ID dimension line */}
                        <line
                          x1={centerX - innerRadius}
                          y1={midY + 20}
                          x2={centerX + innerRadius}
                          y2={midY + 20}
                          stroke="#2563EB"
                          strokeWidth="2"
                          markerStart="url(#arrowStartBlue)"
                          markerEnd="url(#arrowEndBlue)"
                        />
                        <text
                          x={centerX}
                          y={midY + 16}
                          textAnchor="middle"
                          className="text-[10px] font-bold fill-blue-600"
                        >
                          ID: {formatNumber(segment.innerDiameter, 2)}"
                        </text>
                      </g>
                    );
                  })}

                  {/* Outer segment dimensions */}
                  {selectedOuterSegments.map((segment) => {
                    const midY = (depthScale(segment.topDepth) + depthScale(segment.bottomDepth)) / 2;
                    const outerRadius = diameterScale(segment.outerDiameter);
                    const innerRadius = diameterScale(segment.innerDiameter);

                    return (
                      <g key={`dim-outer-${segment.id}`}>
                        {/* Hole/Casing ID dimension line */}
                        <line
                          x1={centerX - outerRadius}
                          y1={midY - 20}
                          x2={centerX + outerRadius}
                          y2={midY - 20}
                          stroke="#059669"
                          strokeWidth="2"
                          markerStart="url(#arrowStartGreen)"
                          markerEnd="url(#arrowEndGreen)"
                        />
                        <text
                          x={centerX}
                          y={midY - 24}
                          textAnchor="middle"
                          className="text-[10px] font-bold fill-green-600"
                        >
                          Hole ID: {formatNumber(segment.outerDiameter, 2)}"
                        </text>

                        {/* Pipe OD dimension line */}
                        <line
                          x1={centerX - innerRadius}
                          y1={midY + 20}
                          x2={centerX + innerRadius}
                          y2={midY + 20}
                          stroke="#F59E0B"
                          strokeWidth="2"
                          markerStart="url(#arrowStartAmber)"
                          markerEnd="url(#arrowEndAmber)"
                        />
                        <text
                          x={centerX}
                          y={midY + 16}
                          textAnchor="middle"
                          className="text-[10px] font-bold fill-amber-600"
                        >
                          Pipe OD: {formatNumber(segment.innerDiameter, 2)}"
                        </text>
                      </g>
                    );
                  })}
                </>
              );
            })()}
            
            {/* Arrow markers for dimension lines - multiple colors */}
            <defs>
              {/* Red arrows for OD */}
              <marker id="arrowStartRed" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <polygon points="0,4 8,0 8,8" fill="#DC2626" />
              </marker>
              <marker id="arrowEndRed" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <polygon points="8,4 0,0 0,8" fill="#DC2626" />
              </marker>
              
              {/* Blue arrows for ID */}
              <marker id="arrowStartBlue" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <polygon points="0,4 8,0 8,8" fill="#2563EB" />
              </marker>
              <marker id="arrowEndBlue" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <polygon points="8,4 0,0 0,8" fill="#2563EB" />
              </marker>
              
              {/* Green arrows for Hole ID */}
              <marker id="arrowStartGreen" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <polygon points="0,4 8,0 8,8" fill="#059669" />
              </marker>
              <marker id="arrowEndGreen" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <polygon points="8,4 0,0 0,8" fill="#059669" />
              </marker>
              
              {/* Amber arrows for Pipe OD in annulus */}
              <marker id="arrowStartAmber" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <polygon points="0,4 8,0 8,8" fill="#F59E0B" />
              </marker>
              <marker id="arrowEndAmber" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <polygon points="8,4 0,0 0,8" fill="#F59E0B" />
              </marker>
            </defs>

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

            {/* TOF lines removed - all data shown in side panel */}
          </svg>
        </div>

        {/* Legend Panel - Right Side */}
        <div className="lg:w-64">
          {/* Legend - Dark Theme */}
          <div className="bg-white bg-opacity-10 rounded-lg p-4 border border-white border-opacity-20 backdrop-blur-sm">
            <h4 className="font-bold text-white mb-3 flex items-center pb-2 border-b border-white border-opacity-20">
              <Info className="w-4 h-4 mr-2 text-vida-primary" />
              Color Legend
            </h4>
            <div className="space-y-3 text-sm">
              {/* Perspective sizing note */}
              <div className="bg-vida-primary bg-opacity-20 rounded p-2 border border-vida-primary border-opacity-40">
                <p className="text-xs text-vida-gray-100 leading-tight">
                  <strong className="text-vida-primary">Perspective Sizing:</strong> Width represents actual diameter - wider sections = larger diameter
                </p>
              </div>
              
              {/* Dynamic Inner Geometry Legend */}
              {uniqueInnerComponents.length > 0 && (
                <div className="border-b border-white border-opacity-20 pb-2">
                  <p className="text-xs font-semibold text-vida-primary mb-2">INNER GEOMETRY (Left Labels)</p>
                  <div className="space-y-1.5">
                    {uniqueInnerComponents.map((component) => {
                      const segment = innerSegments.find(s => s.component === component);
                      return (
                        <div 
                          key={component}
                          className="flex items-center space-x-2 cursor-pointer hover:bg-white hover:bg-opacity-10 p-1 rounded transition-all"
                          onMouseEnter={() => setHighlightedComponentType(component)}
                          onMouseLeave={() => setHighlightedComponentType(null)}
                        >
                          <div className="w-5 h-5 rounded border-2 border-white" style={{backgroundColor: segment.color, opacity: 0.9}}></div>
                          <span className="text-vida-gray-200 font-medium">{component}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {/* Dynamic Outer Geometry Legend */}
              {uniqueOuterComponents.length > 0 && (
                <div className="border-b border-white border-opacity-20 pb-2">
                  <p className="text-xs font-semibold text-vida-primary mb-2">OUTER GEOMETRY (Right Labels)</p>
                  <div className="space-y-1.5">
                    {uniqueOuterComponents.map((component) => {
                      const segment = outerSegments.find(s => s.component === component);
                      return (
                        <div 
                          key={component}
                          className="flex items-center space-x-2 cursor-pointer hover:bg-white hover:bg-opacity-10 p-1 rounded transition-all"
                          onMouseEnter={() => setHighlightedComponentType(component)}
                          onMouseLeave={() => setHighlightedComponentType(null)}
                        >
                          <div className="w-5 h-5 rounded border-2 border-white" style={{backgroundColor: segment.color, opacity: 0.75}}></div>
                          <span className="text-vida-gray-200 font-medium">{component}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {/* Dynamic Special Sections Legend */}
              {(hasShoeTrack || hasRathole) && (
                <div className="border-b border-white border-opacity-20 pb-2">
                  <p className="text-xs font-semibold text-vida-primary mb-2">SPECIAL SECTIONS</p>
                  <div className="space-y-1.5">
                    {hasShoeTrack && (
                      <div 
                        className="flex items-center space-x-2 cursor-pointer hover:bg-white hover:bg-opacity-10 p-1 rounded transition-all"
                        onMouseEnter={() => setHighlightedSpecialSection('shoetrack')}
                        onMouseLeave={() => setHighlightedSpecialSection(null)}
                      >
                        <div className="w-5 h-5 rounded border-2 border-amber-600" style={{backgroundColor: '#FCD34D', opacity: 0.7}}></div>
                        <span className="text-vida-gray-200 font-medium text-xs">Shoe Track (Casing)</span>
                      </div>
                    )}
                    {hasRathole && (
                      <div 
                        className="flex items-center space-x-2 cursor-pointer hover:bg-white hover:bg-opacity-10 p-1 rounded transition-all"
                        onMouseEnter={() => setHighlightedSpecialSection('rathole')}
                        onMouseLeave={() => setHighlightedSpecialSection(null)}
                      >
                        <div className="w-5 h-5 rounded border-2 border-yellow-900" style={{backgroundColor: '#92400E', opacity: 0.6}}>
                          <svg width="20" height="20" viewBox="0 0 20 20">
                            <pattern id="legend-rathole" patternUnits="userSpaceOnUse" width="4" height="4">
                              <path d="M0,4 l4,-4 M-1,1 l2,-2 M3,5 l2,-2" stroke="#78350F" strokeWidth="0.5" />
                            </pattern>
                            <rect width="20" height="20" fill="url(#legend-rathole)" />
                          </svg>
                        </div>
                        <span className="text-vida-gray-200 font-medium text-xs">Rathole (Open Hole)</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              <div className="border-b border-white border-opacity-20 pb-2">
                <p className="text-xs font-semibold text-vida-primary mb-2">DIAMETER INDICATORS</p>
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-1 bg-red-600 rounded"></div>
                    <span className="text-vida-gray-200 font-medium text-xs">OD (Outer Diameter)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-1 bg-blue-600 rounded"></div>
                    <span className="text-vida-gray-200 font-medium text-xs">ID (Inner Diameter)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-1 bg-green-600 rounded"></div>
                    <span className="text-vida-gray-200 font-medium text-xs">Hole/Casing ID</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-1 bg-amber-600 rounded"></div>
                    <span className="text-vida-gray-200 font-medium text-xs">Pipe OD (Annulus)</span>
                  </div>
                </div>
              </div>
              <div className="border-b border-white border-opacity-20 pb-2">
                <p className="text-xs font-semibold text-vida-primary mb-2">SLURRY VISUALIZATION</p>
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <svg width="20" height="20" viewBox="0 0 20 20">
                      <defs>
                        <pattern id="legend-slurry-pattern" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
                          <line x1="0" y1="0" x2="0" y2="8" stroke="white" strokeWidth="1.5" strokeOpacity="0.4" />
                        </pattern>
                      </defs>
                      <rect width="20" height="20" fill="#10B981" fillOpacity="0.85" stroke="white" strokeWidth="2" rx="2" />
                      <rect width="20" height="20" fill="url(#legend-slurry-pattern)" />
                    </svg>
                    <span className="text-vida-gray-200 font-medium text-xs">Slurry in Annulus</span>
                  </div>
                  <div className="text-[10px] text-vida-gray-300 ml-6 italic">
                    Hover over slurry or check side panel for details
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

        </div>
      </div>

      {/* Slurry Stages Panel - Bottom (always visible when slurries exist) */}
      {slurryStagesWithPositions.length > 0 && (
        <div className="mt-6">
          {/* Slurry Stages Panel */}
          <div className="bg-white bg-opacity-10 rounded-lg p-4 border border-white border-opacity-20 backdrop-blur-sm">
            <h4 className="font-bold text-white mb-3 pb-2 border-b border-white border-opacity-20 flex items-center justify-between">
              <div className="flex items-center">
                <i className="pi pi-list mr-2 text-vida-primary"></i>
                Slurry Stages in Annulus
              </div>
              <span className="text-xs bg-vida-primary text-white px-2 py-1 rounded">
                {slurryStagesWithPositions.length} stages
              </span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
              {slurryStagesWithPositions.map((stage, idx) => {
                const isHovered = hoveredSlurryStage === idx;
                return (
                  <div
                    key={`stage-info-${idx}`}
                    onMouseEnter={() => setHoveredSlurryStage(idx)}
                    onMouseLeave={() => setHoveredSlurryStage(null)}
                    className="bg-white bg-opacity-10 rounded-lg p-3 border-2 transition-all cursor-pointer"
                    style={{
                      borderColor: isHovered ? '#FFD700' : stage.color,
                      transform: isHovered ? 'scale(1.02)' : 'scale(1)',
                      boxShadow: isHovered ? '0 4px 12px rgba(255, 215, 0, 0.3)' : 'none'
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-4 h-4 rounded border-2 border-white"
                          style={{ backgroundColor: stage.color }}
                        ></div>
                        <span className="text-sm font-bold text-white">
                          Stage {idx + 1}
                        </span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-xs font-semibold text-vida-gray-300">
                          {stage.type}
                        </span>
                        {stage.name && (
                          <span className="text-[10px] font-medium text-vida-gray-400">
                            {stage.name}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-vida-gray-300">Volume:</span>
                        <span className="font-bold text-white">
                          {formatNumber(stage.volume, 2)} bbl
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-vida-gray-300">Length:</span>
                        <span className="font-bold text-vida-primary">
                          {formatNumber(stage.length, 1)} ft
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-vida-gray-300">TOF:</span>
                        <span className="font-bold text-vida-primary">
                          {formatNumber(stage.topDepth, 1)} ft
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] pt-1 border-t border-white border-opacity-20">
                        <span className="text-vida-gray-400">Bottom:</span>
                        <span className="text-vida-gray-200">
                          {formatNumber(stage.bottomDepth, 1)} ft
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Backdrop and Floating Popup */}
      {popupInfo && (
        <>
          {/* Backdrop - click to close popup */}
          <div
            className="fixed inset-0 z-40"
            onClick={closePopup}
          />

          {/* Floating Popup - appears on click near cursor */}
          <div
            className="fixed z-50"
            style={{
              left: `${popupInfo.x + 10}px`,
              top: `${popupInfo.y + 10}px`,
              maxWidth: '400px',
              maxHeight: '80vh',
              overflow: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
          {/* Popup for Slurry Stage */}
          {popupInfo.type === 'slurry' && (
            <div
              className="rounded-lg p-4 border-2 shadow-2xl bg-white relative"
              style={{
                borderColor: popupInfo.data.color
              }}
            >
              {/* Close button */}
              <button
                onClick={closePopup}
                className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-md"
                style={{ color: popupInfo.data.color }}
              >
                <i className="pi pi-times text-xs font-bold"></i>
              </button>

              <div className="flex items-center justify-between mb-3 pr-8">
                <div>
                  <h4 className="font-bold text-lg" style={{color: popupInfo.data.color}}>
                    {popupInfo.data.type}
                  </h4>
                  {popupInfo.data.name && (
                    <p className="text-sm font-medium text-vida-gray-600 mt-1">
                      {popupInfo.data.name}
                    </p>
                  )}
                </div>
                <span
                  className="text-xs font-semibold px-2 py-1 rounded"
                  style={{
                    backgroundColor: popupInfo.data.color,
                    color: 'white'
                  }}
                >
                  STAGE {popupInfo.data.stageIndex + 1}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="bg-white bg-opacity-60 rounded p-2">
                  <div className="flex justify-between mb-1">
                    <span className="text-vida-gray-600 font-medium">Volume:</span>
                    <span className="font-bold text-vida-gray-900">
                      {formatNumber(popupInfo.data.volume, 2)} bbl
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-vida-gray-600 font-medium">Length:</span>
                    <span className="font-bold text-vida-primary">
                      {formatNumber(popupInfo.data.length, 1)} ft
                    </span>
                  </div>
                </div>

                <div className="bg-white bg-opacity-60 rounded p-2">
                  <div className="flex justify-between mb-1">
                    <span className="text-vida-gray-600 font-medium">Top of Fluid:</span>
                    <span className="font-bold text-vida-gray-900">
                      {formatNumber(popupInfo.data.topDepth, 1)} ft
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-vida-gray-600 font-medium">Bottom Depth:</span>
                    <span className="font-bold text-vida-gray-900">
                      {formatNumber(popupInfo.data.bottomDepth, 1)} ft
                    </span>
                  </div>
                </div>

                <div
                  className="rounded p-3 mt-2"
                  style={{
                    backgroundColor: popupInfo.data.color,
                    color: 'white'
                  }}
                >
                  <div className="text-center">
                    <div className="text-xs font-semibold mb-1">SLURRY IN ANNULUS</div>
                    <div className="text-lg font-bold">
                      {formatNumber(popupInfo.data.topDepth, 1)} - {formatNumber(popupInfo.data.bottomDepth, 1)} ft
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Popup for Segment */}
          {popupInfo.type === 'segment' && (
            <div
              className="rounded-lg p-4 border-2 shadow-2xl relative"
              style={{
                backgroundColor: popupInfo.data.type === 'inner' ? '#EFF6FF' : '#ECFDF5',
                borderColor: popupInfo.data.color
              }}
            >
              {/* Close button */}
              <button
                onClick={closePopup}
                className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-md z-10"
                style={{ color: popupInfo.data.color }}
              >
                <i className="pi pi-times text-xs font-bold"></i>
              </button>

              <div className="flex items-center justify-between mb-3 pr-8">
                <h4 className="font-bold text-lg" style={{color: popupInfo.data.color}}>
                  {popupInfo.data.component}
                </h4>
                <span
                  className="text-xs font-semibold px-2 py-1 rounded"
                  style={{
                    backgroundColor: popupInfo.data.color,
                    color: 'white'
                  }}
                >
                  {popupInfo.data.type === 'inner' ? 'INNER' : 'OUTER'}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="bg-white bg-opacity-60 rounded p-2">
                  <div className="flex justify-between mb-1">
                    <span className="text-vida-gray-600 font-medium">Top Depth:</span>
                    <span className="font-bold text-vida-gray-900">
                      {formatNumber(popupInfo.data.topDepth, 0)} ft
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-vida-gray-600 font-medium">Bottom Depth:</span>
                    <span className="font-bold text-vida-gray-900">
                      {formatNumber(popupInfo.data.bottomDepth, 0)} ft
                    </span>
                  </div>
                  <div className="flex justify-between mt-1 pt-1 border-t border-vida-gray-300">
                    <span className="text-vida-gray-600 font-medium">Length:</span>
                    <span className="font-bold text-vida-primary">
                      {formatNumber(popupInfo.data.length, 0)} ft
                    </span>
                  </div>
                </div>

                {popupInfo.data.type === 'inner' && (
                    <>
                      <div className="bg-white bg-opacity-60 rounded p-2">
                        <div className="flex justify-between mb-1">
                          <span className="text-vida-gray-600 font-medium">Inner Diameter:</span>
                          <span className="font-bold text-vida-gray-900">
                            {formatNumber(popupInfo.data.innerDiameter, 3)}"
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-vida-gray-600 font-medium">Outer Diameter:</span>
                          <span className="font-bold text-vida-gray-900">
                            {formatNumber(popupInfo.data.outerDiameter, 3)}"
                          </span>
                        </div>
                        <div className="flex justify-between mt-1 pt-1 border-t border-vida-gray-300">
                          <span className="text-vida-gray-600 font-medium">Wall Thickness:</span>
                          <span className="font-bold" style={{color: popupInfo.data.color}}>
                            {formatNumber((popupInfo.data.outerDiameter - popupInfo.data.innerDiameter) / 2, 3)}"
                          </span>
                        </div>
                      </div>

                      {/* Shoe Track Info */}
                      {popupInfo.data.hasShoeTrack && (
                        <div className="bg-amber-50 rounded p-2 border border-amber-400">
                          <div className="flex items-center gap-2 mb-1">
                            <i className="pi pi-info-circle text-amber-600"></i>
                            <span className="text-xs font-bold text-amber-900">Shoe Track Present</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-amber-700 font-medium">Shoe Track Length:</span>
                            <span className="font-bold text-amber-900">
                              {formatNumber(popupInfo.data.shoeTrackLength, 1)} ft
                            </span>
                          </div>
                          <div className="flex justify-between text-xs mt-1">
                            <span className="text-amber-700 font-medium">Shoe Track Volume:</span>
                            <span className="font-bold text-amber-900">
                              {formatNumber(popupInfo.data.shoeTrackVolume, 2)} bbl
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {popupInfo.data.type === 'outer' && (
                    <>
                      {/* Inner Component Info */}
                      {popupInfo.data.data?.innerComponent && (
                        <div className="bg-blue-50 rounded p-2 border border-blue-400 mb-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-blue-700">Inner String:</span>
                            <span className="text-sm font-bold text-blue-900">
                              {popupInfo.data.data.innerComponent}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="bg-white bg-opacity-60 rounded p-2">
                        <div className="flex justify-between mb-1">
                          <span className="text-vida-gray-600 font-medium">Hole/Casing ID:</span>
                          <span className="font-bold text-vida-gray-900">
                            {formatNumber(popupInfo.data.outerDiameter, 3)}"
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-vida-gray-600 font-medium">Pipe OD:</span>
                          <span className="font-bold text-vida-gray-900">
                            {formatNumber(popupInfo.data.innerDiameter, 3)}"
                          </span>
                        </div>
                        <div className="flex justify-between mt-1 pt-1 border-t border-vida-gray-300">
                          <span className="text-vida-gray-600 font-medium">Annular Gap:</span>
                          <span className="font-bold" style={{color: popupInfo.data.color}}>
                            {formatNumber((popupInfo.data.outerDiameter - popupInfo.data.innerDiameter) / 2, 3)}"
                          </span>
                        </div>
                      </div>

                      {/* Rathole Info */}
                      {popupInfo.data.hasRathole && (
                        <div className="bg-yellow-50 rounded p-2 border border-yellow-700">
                          <div className="flex items-center gap-2 mb-1">
                            <i className="pi pi-info-circle text-yellow-800"></i>
                            <span className="text-xs font-bold text-yellow-900">Rathole Present</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-yellow-800 font-medium">Rathole Length:</span>
                            <span className="font-bold text-yellow-900">
                              {formatNumber(popupInfo.data.ratholeLength, 1)} ft
                            </span>
                          </div>
                          <div className="text-xs mt-1 text-yellow-800">
                            <i className="pi pi-exclamation-triangle mr-1"></i>
                            Not included in volume calculation
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <div
                    className="rounded p-3 mt-2"
                    style={{
                      backgroundColor: popupInfo.data.color,
                      color: 'white'
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Volume:</span>
                      <span className="text-xl font-bold">
                        {formatNumber(popupInfo.data.volume, 2)} bbl
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
