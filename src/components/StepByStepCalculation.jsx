import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { Card } from 'primereact/card';
import { Tooltip } from 'primereact/tooltip';
import { formatNumber } from '../utils/calculations';

export default function StepByStepCalculation({ results }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  // Build calculation steps
  const steps = [];
  
  // Step 0: Introduction
  steps.push({
    title: 'Calculation Overview',
    type: 'intro',
    description: 'We will calculate the total circulated mud volume in three main sections',
    formula: 'Total Volume = Inner Volume + Outer Volume',
    data: {
      innerCount: results.innerCalculations.length,
      outerCount: results.outerCalculations.length
    }
  });

  // Inner geometry steps
  results.innerCalculations.forEach((calc, index) => {
    // Generate explanation for why this segment exists
    let segmentExplanation = '';
    if (index === 0) {
      segmentExplanation = 'This is the first inner geometry segment starting from the surface.';
    } else {
      const prevCalc = results.innerCalculations[index - 1];
      if (calc.componentType !== prevCalc.componentType) {
        segmentExplanation = `Geometry changes from ${prevCalc.componentType} to ${calc.componentType} at ${calc.topDepth} ft.`;
      } else if (calc.innerDiameter !== prevCalc.innerDiameter || calc.outerDiameter !== prevCalc.outerDiameter) {
        segmentExplanation = `Pipe dimensions change at ${calc.topDepth} ft (ID: ${formatNumber(calc.innerDiameter, 3)}" → OD: ${formatNumber(calc.outerDiameter, 3)}").`;
      }
    }

    steps.push({
      title: `Inner Geometry - Segment ${index + 1}`,
      type: 'inner',
      description: `Calculate volume for ${calc.componentType}`,
      segmentExplanation,
      component: calc.componentType,
      depth: `${calc.topDepth} - ${calc.bottomDepth} ft`,
      steps: [
        {
          label: 'Step 1: Calculate Capacity',
          formula: 'Capacity = ID² / 1029.4',
          calculation: `(${formatNumber(calc.innerDiameter, 3)})² / 1029.4`,
          result: `${formatNumber(calc.capacity, 4)} bbl/ft`,
          tooltip: `Calculated using Inner Diameter (${formatNumber(calc.innerDiameter, 3)}") from geometry data. Formula: ID² / 1029.4 = ${formatNumber(calc.innerDiameter, 3)}² / 1029.4 = ${formatNumber(calc.capacity, 4)} bbl/ft`
        },
        {
          label: 'Step 2: Determine Length',
          formula: 'Length = Bottom - Top',
          calculation: `${calc.bottomDepth} - ${calc.topDepth}`,
          result: `${formatNumber(calc.length, 0)} ft`,
          tooltip: `Calculated from measured depths: Bottom Depth (${calc.bottomDepth} ft) - Top Depth (${calc.topDepth} ft) = ${formatNumber(calc.length, 0)} ft. These depths come from the geometry data.`
        },
        {
          label: 'Step 3: Calculate Volume',
          formula: 'Volume = Capacity × Length',
          calculation: `${formatNumber(calc.capacity, 4)} × ${formatNumber(calc.length, 0)}`,
          result: `${formatNumber(calc.pipeVolume, 1)} bbl`,
          tooltip: `Calculated by multiplying Capacity (${formatNumber(calc.capacity, 4)} bbl/ft from Step 1) × Length (${formatNumber(calc.length, 0)} ft from Step 2) = ${formatNumber(calc.pipeVolume, 1)} bbl`
        }
      ],
      shoeTrack: calc.shoeTrackVolume > 0 ? {
        label: 'Step 4: Add Shoe Track',
        formula: 'Shoe Track Volume',
        result: `${formatNumber(calc.shoeTrackVolume, 1)} bbl`,
        tooltip: calc.shoeTrackLength > 0 ? `Calculated from Shoe Track Length (${formatNumber(calc.shoeTrackLength, 1)} ft) × Capacity (${formatNumber(calc.capacity, 4)} bbl/ft) = ${formatNumber(calc.shoeTrackVolume, 1)} bbl. Shoe track data comes from pump schedule.` : `Shoe Track Volume provided directly from pump schedule data: ${formatNumber(calc.shoeTrackVolume, 1)} bbl`
      } : null,
      total: calc.totalVolume,
      data: calc
    });
  });

  // Outer geometry steps
  results.outerCalculations.forEach((calc, index) => {
    const isOpenHole = calc.componentType === 'Open Hole';
    
    // Generate explanation for why this outer segment exists
    let segmentExplanation = '';
    let excessExplanation = '';
    
    if (index === 0) {
      segmentExplanation = `This is the first annular segment. We calculate the volume between the ${calc.innerComponent || 'inner string'} (OD: ${formatNumber(calc.currentPipeOD, 3)}") and the ${calc.componentType} (ID: ${formatNumber(calc.holeDiameter || calc.prevCasingID, 3)}").`;
    } else {
      const prevCalc = results.outerCalculations[index - 1];
      
      // Check if outer geometry changed
      if (calc.componentType !== prevCalc.componentType) {
        segmentExplanation = `Outer geometry changes from ${prevCalc.componentType} to ${calc.componentType} at ${calc.topDepth} ft.`;
      } 
      // Check if inner string changed
      else if (calc.innerComponent !== prevCalc.innerComponent) {
        segmentExplanation = `Inner string changes from ${prevCalc.innerComponent} to ${calc.innerComponent} at ${calc.topDepth} ft, requiring a new annular calculation with different pipe OD (${formatNumber(prevCalc.currentPipeOD, 3)}" → ${formatNumber(calc.currentPipeOD, 3)}").`;
      }
      // Check if diameters changed
      else if (calc.currentPipeOD !== prevCalc.currentPipeOD || 
               (calc.holeDiameter || calc.prevCasingID) !== (prevCalc.holeDiameter || prevCalc.prevCasingID)) {
        segmentExplanation = `Annular dimensions change at ${calc.topDepth} ft.`;
      }
    }
    
    // Explain excess factor if present
    if (isOpenHole && calc.excessFactor > 1) {
      const excessPercent = calc.annularExcess || ((calc.excessFactor - 1) * 100);
      excessExplanation = `Open hole sections often have irregular walls and washouts. An excess factor of ${formatNumber(excessPercent, 1)}% is applied to account for the additional volume. This increases the base capacity by multiplying it by ${formatNumber(calc.excessFactor, 2)}.`;
    }
    
    const calcSteps = [
      {
        label: 'Step 1: Calculate Base Capacity',
        formula: isOpenHole 
          ? 'Capacity = (Hole_Ø² - Pipe_OD²) / 1029.4'
          : 'Capacity = (Casing_ID² - Pipe_OD²) / 1029.4',
        calculation: `(${formatNumber(calc.holeDiameter || calc.prevCasingID, 3)}² - ${formatNumber(calc.currentPipeOD, 3)}²) / 1029.4`,
        result: `${formatNumber(calc.baseCapacity || calc.capacity, 4)} bbl/ft`,
        explanation: `Calculate the annular space between the outer boundary (${formatNumber(calc.holeDiameter || calc.prevCasingID, 3)}" ID) and the inner pipe (${formatNumber(calc.currentPipeOD, 3)}" OD).`,
        tooltip: isOpenHole 
          ? `Calculated using Hole Diameter (${formatNumber(calc.holeDiameter, 3)}" from outer geometry) and Pipe OD (${formatNumber(calc.currentPipeOD, 3)}" from ${calc.innerComponent} inner geometry). Formula: (${formatNumber(calc.holeDiameter, 3)}² - ${formatNumber(calc.currentPipeOD, 3)}²) / 1029.4 = ${formatNumber(calc.baseCapacity || calc.capacity, 4)} bbl/ft`
          : `Calculated using Casing ID (${formatNumber(calc.prevCasingID, 3)}" from outer geometry) and Pipe OD (${formatNumber(calc.currentPipeOD, 3)}" from ${calc.innerComponent} inner geometry). Formula: (${formatNumber(calc.prevCasingID, 3)}² - ${formatNumber(calc.currentPipeOD, 3)}²) / 1029.4 = ${formatNumber(calc.baseCapacity || calc.capacity, 4)} bbl/ft`
      }
    ];

    if (isOpenHole && calc.excessFactor > 1) {
      const excessPercent = calc.annularExcess || ((calc.excessFactor - 1) * 100);
      calcSteps.push({
        label: 'Step 2: Apply Excess Factor',
        formula: 'Effective Capacity = Base × (1 + Excess%/100)',
        calculation: `${formatNumber(calc.baseCapacity, 4)} × (1 + ${formatNumber(excessPercent, 1)}/100) = ${formatNumber(calc.baseCapacity, 4)} × ${formatNumber(calc.excessFactor, 2)}`,
        result: `${formatNumber(calc.effectiveCapacity, 4)} bbl/ft`,
        explanation: excessExplanation,
        tooltip: `Calculated by applying Excess Factor (${formatNumber(excessPercent, 1)}% from outer geometry data) to Base Capacity (${formatNumber(calc.baseCapacity, 4)} bbl/ft from Step 1). Formula: ${formatNumber(calc.baseCapacity, 4)} × ${formatNumber(calc.excessFactor, 2)} = ${formatNumber(calc.effectiveCapacity, 4)} bbl/ft`
      });
    }

    const lengthStep = {
      label: isOpenHole && calc.excessFactor > 1 ? 'Step 3: Determine Length' : 'Step 2: Determine Length',
      formula: 'Length = Bottom - Top',
      calculation: `${calc.bottomDepth} - ${calc.topDepth}`,
      result: `${formatNumber(calc.effectiveLength || calc.length, 0)} ft`,
      tooltip: `Calculated from depth range: ${calc.topDepth} ft (top) to ${calc.bottomDepth} ft (bottom) = ${formatNumber(calc.length, 0)} ft. This represents the overlap between the ${calc.componentType} outer geometry and the ${calc.innerComponent} inner string.`
    };

    if (calc.ratholeLength > 0) {
      lengthStep.formula += ' - Rathole';
      lengthStep.calculation += ` - ${calc.ratholeLength}`;
      lengthStep.tooltip += `. Rathole (${calc.ratholeLength} ft from job data) is subtracted, giving effective length: ${formatNumber(calc.effectiveLength, 0)} ft`;
    }

    calcSteps.push(lengthStep);

    calcSteps.push({
      label: `Step ${calcSteps.length + 1}: Calculate Volume`,
      formula: 'Volume = Capacity × Length',
      calculation: `${formatNumber(calc.effectiveCapacity || calc.capacity, 4)} × ${formatNumber(calc.effectiveLength || calc.length, 0)}`,
      result: `${formatNumber(calc.volume, 1)} bbl`,
      tooltip: `Calculated by multiplying ${isOpenHole && calc.excessFactor > 1 ? 'Effective Capacity' : 'Capacity'} (${formatNumber(calc.effectiveCapacity || calc.capacity, 4)} bbl/ft from previous step) × Length (${formatNumber(calc.effectiveLength || calc.length, 0)} ft from previous step) = ${formatNumber(calc.volume, 1)} bbl`
    });

    steps.push({
      title: `Outer Geometry - Segment ${index + 1}`,
      type: 'outer',
      description: `Calculate annular volume for ${calc.componentType}`,
      segmentExplanation,
      component: calc.componentType,
      depth: `${calc.topDepth} - ${calc.bottomDepth} ft`,
      innerString: calc.innerComponent,
      steps: calcSteps,
      total: calc.volume,
      data: calc
    });
  });

  // Summary step
  steps.push({
    title: 'Final Summary',
    type: 'summary',
    description: 'Sum all volumes to get total circulated volume',
    innerTotal: results.totalInnerVolume,
    outerTotal: results.totalOuterVolume,
    grandTotal: results.totalCirculatedVolume,
    breakdown: {
      inner: results.innerCalculations.map(c => ({
        name: c.componentType,
        volume: c.totalVolume
      })),
      outer: results.outerCalculations.map(c => ({
        name: c.componentType,
        volume: c.volume
      }))
    }
  });

  const currentStepData = steps[currentStep];

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const reset = () => {
    setCurrentStep(0);
    setAutoPlay(false);
  };

  // Auto-play functionality
  React.useEffect(() => {
    if (autoPlay && currentStep < steps.length - 1) {
      const timer = setTimeout(() => {
        nextStep();
      }, 2000);
      return () => clearTimeout(timer);
    } else if (autoPlay && currentStep === steps.length - 1) {
      setAutoPlay(false);
    }
  }, [autoPlay, currentStep]);

  return (
    <Card className="bg-gradient-to-br from-vida-gray-800 to-vida-gray-900 border-2 border-vida-primary shadow-2xl">
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-white border-opacity-20">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <i className="pi pi-chart-line text-vida-primary"></i>
          Step-by-Step Calculation
        </h3>
        <div className="flex items-center gap-2">
          <Button
            label={autoPlay ? 'Pause' : 'Auto Play'}
            icon="pi pi-play"
            onClick={() => setAutoPlay(!autoPlay)}
            className={`p-button-sm ${autoPlay ? 'p-button-warning' : ''}`}
            size="small"
          />
          <Button
            icon="pi pi-refresh"
            onClick={reset}
            className="p-button-secondary p-button-sm"
            tooltip="Reset"
            size="small"
          />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold text-white uppercase tracking-wide">
            Step {currentStep + 1} of {steps.length}
          </span>
          <span className="text-xs font-semibold text-vida-primary">
            {Math.round(((currentStep + 1) / steps.length) * 100)}%
          </span>
        </div>
        <ProgressBar 
          value={((currentStep + 1) / steps.length) * 100} 
          showValue={false}
        />
      </div>

      {/* Step Content */}
      <div className="min-h-[300px]">
        {/* Intro Step - Maximum Density */}
        {currentStepData.type === 'intro' && (
          <div className="py-2 px-2.5">
            {/* Compact Header */}
            <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/20">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-vida-primary to-red-700 rounded flex items-center justify-center">
                  <i className="pi pi-calculator text-white text-sm"></i>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">Wellbore Volume Calculation</h4>
                  <p className="text-[9px] text-vida-gray-400 leading-tight">VIDA Cementing • Step-by-Step Analysis</p>
                </div>
              </div>
              <div className="bg-vida-primary/20 border border-vida-primary rounded px-2 py-1">
                <p className="text-[10px] font-mono font-bold text-vida-primary leading-tight">{currentStepData.formula}</p>
              </div>
            </div>

            {/* Dense Data Grid */}
            <div className="grid grid-cols-4 gap-1.5 mb-2">
              {/* Inner Segments */}
              <div className="bg-gradient-to-br from-blue-900/30 to-blue-950/30 rounded p-1.5 border border-blue-500/50">
                <div className="flex items-center gap-1 mb-1">
                  <div className="w-5 h-5 bg-blue-500 rounded-sm flex items-center justify-center flex-shrink-0">
                    <i className="pi pi-circle text-white text-[8px]"></i>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-white leading-tight truncate">Inner</p>
                    <p className="text-[8px] text-blue-400 leading-tight">Pipe</p>
                  </div>
                </div>
                <div className="bg-white/5 rounded px-1.5 py-1 mb-1">
                  <p className="text-lg font-bold text-white text-center leading-tight">{currentStepData.data.innerCount}</p>
                  <p className="text-[8px] text-vida-gray-400 text-center leading-tight uppercase">Segments</p>
                </div>
                <p className="text-[8px] font-mono text-blue-400 text-center leading-tight">ID²/1029.4</p>
              </div>

              {/* Outer Segments */}
              <div className="bg-gradient-to-br from-green-900/30 to-green-950/30 rounded p-1.5 border border-green-500/50">
                <div className="flex items-center gap-1 mb-1">
                  <div className="w-5 h-5 bg-green-500 rounded-sm flex items-center justify-center flex-shrink-0">
                    <i className="pi pi-circle-off text-white text-[8px]"></i>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-white leading-tight truncate">Outer</p>
                    <p className="text-[8px] text-green-400 leading-tight">Annular</p>
                  </div>
                </div>
                <div className="bg-white/5 rounded px-1.5 py-1 mb-1">
                  <p className="text-lg font-bold text-white text-center leading-tight">{currentStepData.data.outerCount}</p>
                  <p className="text-[8px] text-vida-gray-400 text-center leading-tight uppercase">Segments</p>
                </div>
                <p className="text-[8px] font-mono text-green-400 text-center leading-tight">(OD²-ID²)/1029.4</p>
              </div>

              {/* Total */}
              <div className="bg-gradient-to-br from-vida-primary/20 to-red-900/20 rounded p-1.5 border border-vida-primary/50">
                <div className="flex items-center gap-1 mb-1">
                  <div className="w-5 h-5 bg-vida-primary rounded-sm flex items-center justify-center flex-shrink-0">
                    <i className="pi pi-sitemap text-white text-[8px]"></i>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-white leading-tight truncate">Total</p>
                    <p className="text-[8px] text-vida-primary leading-tight">Combined</p>
                  </div>
                </div>
                <div className="bg-white/5 rounded px-1.5 py-1 mb-1">
                  <p className="text-lg font-bold text-white text-center leading-tight">
                    {currentStepData.data.innerCount + currentStepData.data.outerCount}
                  </p>
                  <p className="text-[8px] text-vida-gray-400 text-center leading-tight uppercase">Segments</p>
                </div>
                <p className="text-[8px] font-mono text-vida-primary text-center leading-tight">{currentStepData.data.innerCount}+{currentStepData.data.outerCount}</p>
              </div>

              {/* Calculation Steps Preview */}
              <div className="bg-gradient-to-br from-purple-900/30 to-purple-950/30 rounded p-1.5 border border-purple-500/50">
                <div className="flex items-center gap-1 mb-1">
                  <div className="w-5 h-5 bg-purple-500 rounded-sm flex items-center justify-center flex-shrink-0">
                    <i className="pi pi-list text-white text-[8px]"></i>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-white leading-tight truncate">Steps</p>
                    <p className="text-[8px] text-purple-400 leading-tight">Analysis</p>
                  </div>
                </div>
                <div className="bg-white/5 rounded px-1.5 py-1 mb-1">
                  <p className="text-lg font-bold text-white text-center leading-tight">
                    {currentStepData.data.innerCount + currentStepData.data.outerCount + 2}
                  </p>
                  <p className="text-[8px] text-vida-gray-400 text-center leading-tight uppercase">Total Steps</p>
                </div>
                <p className="text-[8px] font-mono text-purple-400 text-center leading-tight">Intro+Calc+Sum</p>
              </div>
            </div>

            {/* Compact Info Grid */}
            <div className="grid grid-cols-4 gap-1.5 mb-2">
              <div className="bg-white/5 rounded px-1.5 py-1 border border-white/10">
                <p className="text-[8px] font-semibold text-vida-gray-400 uppercase leading-tight">Method</p>
                <p className="text-[10px] text-white font-medium leading-tight">Segment analysis</p>
              </div>
              <div className="bg-white/5 rounded px-1.5 py-1 border border-white/10">
                <p className="text-[8px] font-semibold text-vida-gray-400 uppercase leading-tight">Unit</p>
                <p className="text-[10px] text-white font-medium leading-tight">Barrels (bbl)</p>
              </div>
              <div className="bg-white/5 rounded px-1.5 py-1 border border-white/10">
                <p className="text-[8px] font-semibold text-vida-gray-400 uppercase leading-tight">Source</p>
                <p className="text-[10px] text-white font-medium leading-tight">VIDA Database</p>
              </div>
              <div className="bg-white/5 rounded px-1.5 py-1 border border-white/10">
                <p className="text-[8px] font-semibold text-vida-gray-400 uppercase leading-tight">Mode</p>
                <p className="text-[10px] text-white font-medium leading-tight">Interactive</p>
              </div>
            </div>

            {/* Key Formulas Reference */}
            <div className="bg-gradient-to-r from-vida-gray-800/50 to-vida-gray-900/50 rounded p-1.5 mb-2 border border-white/10">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-[8px] font-semibold text-blue-400 uppercase mb-0.5 leading-tight">Inner Formulas:</p>
                  <p className="text-[9px] font-mono text-white leading-tight">• Capacity = ID² / 1029.4</p>
                  <p className="text-[9px] font-mono text-white leading-tight">• Volume = Capacity × Length</p>
                  <p className="text-[9px] font-mono text-white leading-tight">• + Shoe Track (if present)</p>
                </div>
                <div>
                  <p className="text-[8px] font-semibold text-green-400 uppercase mb-0.5 leading-tight">Outer Formulas:</p>
                  <p className="text-[9px] font-mono text-white leading-tight">• Capacity = (OD²-ID²) / 1029.4</p>
                  <p className="text-[9px] font-mono text-white leading-tight">• × (1 + Excess%) for open hole</p>
                  <p className="text-[9px] font-mono text-white leading-tight">• × (Length - Rathole)</p>
                </div>
              </div>
            </div>

            {/* Compact Action */}
            <div className="text-center">
              <button className="inline-flex items-center gap-1.5 bg-vida-primary hover:bg-vida-primary/90 text-white px-3 py-1 rounded font-semibold text-[10px] transition-all shadow-md w-full justify-center">
                <i className="pi pi-play text-[10px]"></i>
                START DETAILED WALKTHROUGH ({currentStepData.data.innerCount + currentStepData.data.outerCount + 2} STEPS)
                <i className="pi pi-arrow-right text-[10px]"></i>
              </button>
            </div>
          </div>
        )}

        {/* Inner/Outer Calculation Steps */}
        {(currentStepData.type === 'inner' || currentStepData.type === 'outer') && (
          <div>
            <div className="bg-white bg-opacity-10 border-l-4 border-vida-primary rounded-lg p-3 mb-3 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-base font-bold text-white">{currentStepData.title}</h4>
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide ${
                  currentStepData.type === 'inner' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'
                }`}>
                  {currentStepData.component}
                </span>
              </div>
              
              {/* Segment explanation */}
              {currentStepData.segmentExplanation && (
                <div className="bg-yellow-500 bg-opacity-20 border-l-2 border-yellow-400 p-2 mb-2 rounded text-xs">
                  <span className="font-semibold text-yellow-400">💡 </span>
                  <span className="text-white">{currentStepData.segmentExplanation}</span>
                </div>
              )}
              
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="bg-white bg-opacity-10 px-2 py-1 rounded border border-white border-opacity-30">
                  <strong className="text-vida-gray-300">Depth:</strong> <span className="text-white">{currentStepData.depth}</span>
                </span>
                {currentStepData.innerString && (
                  <span className="bg-white bg-opacity-10 px-2 py-1 rounded border border-white border-opacity-30">
                    <strong className="text-vida-gray-300">Inner:</strong> <span className="text-white">{currentStepData.innerString}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              {currentStepData.steps.map((step, idx) => (
                <div key={idx} className="bg-white bg-opacity-5 rounded-lg p-2 border border-white border-opacity-20 shadow-sm hover:bg-opacity-10 transition-all">
                  <p className="font-bold text-white text-sm mb-2 uppercase tracking-wide">{step.label}</p>
                  
                  {/* Step explanation */}
                  {step.explanation && (
                    <div className="bg-blue-500 bg-opacity-20 border-l-2 border-blue-400 rounded p-1.5 mb-2">
                      <p className="text-xs text-white">
                        <span className="font-semibold text-blue-400">ℹ️ </span>
                        {step.explanation}
                      </p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div>
                      <p className="text-xs text-vida-gray-300 mb-0.5 font-semibold uppercase tracking-wide">Formula:</p>
                      <p className="text-xs font-mono text-white bg-white bg-opacity-5 px-2 py-1 rounded">{step.formula}</p>
                    </div>
                    <div>
                      <p className="text-xs text-vida-gray-300 mb-0.5 font-semibold uppercase tracking-wide">Calculation:</p>
                      <p className="text-xs font-mono text-white bg-white bg-opacity-5 px-2 py-1 rounded">{step.calculation}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 mb-0.5">
                        <p className="text-xs text-vida-gray-300 font-semibold uppercase tracking-wide">Result:</p>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold bg-purple-600 text-white">
                          🧮
                        </span>
                      </div>
                      <Tooltip target={`.result-tooltip-${currentStep}-${idx}`} position="top" className="text-xs max-w-md" />
                      <p 
                        className={`result-tooltip-${currentStep}-${idx} text-base font-bold text-vida-primary bg-white bg-opacity-10 px-2 py-1 rounded border-2 border-vida-primary cursor-help`}
                        data-pr-tooltip={step.tooltip}
                      >
                        {step.result}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {currentStepData.shoeTrack && (
                <div className="bg-orange-500 bg-opacity-20 rounded-lg p-2 border border-orange-400">
                  <p className="font-bold text-white text-sm mb-2 uppercase tracking-wide">{currentStepData.shoeTrack.label}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <p className="text-xs text-vida-gray-300 mb-0.5 font-semibold uppercase tracking-wide">Formula:</p>
                      <p className="text-xs font-mono text-white bg-white bg-opacity-5 px-2 py-1 rounded">{currentStepData.shoeTrack.formula}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 mb-0.5">
                        <p className="text-xs text-vida-gray-300 font-semibold uppercase tracking-wide">Result:</p>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold bg-purple-600 text-white">
                          🧮
                        </span>
                      </div>
                      <Tooltip target=".shoetrack-result-tooltip" position="top" className="text-xs max-w-md" />
                      <p 
                        className="shoetrack-result-tooltip text-base font-bold text-orange-400 bg-white bg-opacity-10 px-2 py-1 rounded border-2 border-orange-400 cursor-help"
                        data-pr-tooltip={currentStepData.shoeTrack.tooltip}
                      >
                        {currentStepData.shoeTrack.result}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-r from-vida-primary to-vida-primary-dark rounded-lg p-3 mt-2 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white uppercase tracking-wide">Segment Total:</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-white text-vida-primary">
                      🧮
                    </span>
                  </div>
                  <Tooltip target=".segment-total-tooltip" position="top" className="text-xs max-w-md" />
                  <span 
                    className="segment-total-tooltip text-xl font-bold text-white bg-white bg-opacity-20 px-3 py-1 rounded border-2 border-white cursor-help"
                    data-pr-tooltip={`Sum of all ${currentStepData.type === 'inner' ? 'pipe' : 'annular'} volumes in this segment. Calculated by adding all step results together: ${formatNumber(currentStepData.total, 1)} bbl`}
                  >
                    {formatNumber(currentStepData.total, 1)} bbl
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Summary Step */}
        {currentStepData.type === 'summary' && (
          <div>
            <div className="text-center mb-3">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-green-600 bg-opacity-20 rounded-full mb-2 border-2 border-green-500">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
              <h4 className="text-xl font-bold text-white mb-1">{currentStepData.title}</h4>
              <p className="text-sm text-vida-gray-300">{currentStepData.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              <div className="bg-white bg-opacity-10 rounded-lg p-3 backdrop-blur-sm border-l-4 border-blue-500">
                <h5 className="text-sm font-bold text-white mb-2 uppercase tracking-wide">Inner Geometry</h5>
                <div className="space-y-1">
                  {currentStepData.breakdown.inner.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span className="text-vida-gray-300">{item.name}</span>
                      <span className="font-bold text-white">{formatNumber(item.volume, 1)} bbl</span>
                    </div>
                  ))}
                  <div className="border-t-2 border-blue-500 pt-1.5 mt-1.5">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-white uppercase">Total:</span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold bg-purple-600 text-white">
                          🧮
                        </span>
                      </div>
                      <Tooltip target=".inner-total-tooltip" position="top" className="text-xs max-w-md" />
                      <span 
                        className="inner-total-tooltip text-base font-bold text-blue-400 bg-white bg-opacity-10 px-2 py-1 rounded border-2 border-blue-400 cursor-help"
                        data-pr-tooltip={`Sum of all inner geometry volumes: ${currentStepData.breakdown.inner.map(i => `${i.name} (${formatNumber(i.volume, 1)} bbl)`).join(' + ')} = ${formatNumber(currentStepData.innerTotal, 1)} bbl`}
                      >
                        {formatNumber(currentStepData.innerTotal, 1)} bbl
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white bg-opacity-10 rounded-lg p-3 backdrop-blur-sm border-l-4 border-green-500">
                <h5 className="text-sm font-bold text-white mb-2 uppercase tracking-wide">Outer Geometry</h5>
                <div className="space-y-1">
                  {currentStepData.breakdown.outer.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span className="text-vida-gray-300">{item.name}</span>
                      <span className="font-bold text-white">{formatNumber(item.volume, 1)} bbl</span>
                    </div>
                  ))}
                  <div className="border-t-2 border-green-500 pt-1.5 mt-1.5">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-white uppercase">Total:</span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold bg-purple-600 text-white">
                          🧮
                        </span>
                      </div>
                      <Tooltip target=".outer-total-tooltip" position="top" className="text-xs max-w-md" />
                      <span 
                        className="outer-total-tooltip text-base font-bold text-green-400 bg-white bg-opacity-10 px-2 py-1 rounded border-2 border-green-400 cursor-help"
                        data-pr-tooltip={`Sum of all outer geometry (annular) volumes: ${currentStepData.breakdown.outer.map(o => `${o.name} (${formatNumber(o.volume, 1)} bbl)`).join(' + ')} = ${formatNumber(currentStepData.outerTotal, 1)} bbl`}
                      >
                        {formatNumber(currentStepData.outerTotal, 1)} bbl
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-vida-primary to-vida-primary-dark rounded-lg p-4 text-white text-center shadow-2xl border-2 border-vida-primary">
              <div className="flex items-center justify-center gap-2 mb-2">
                <i className="pi pi-check-circle text-white text-lg"></i>
                <p className="text-sm font-bold uppercase tracking-wide">Total Circulated Volume</p>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-white text-vida-primary animate-pulse">
                  🧮 FINAL
                </span>
              </div>
              <Tooltip target=".grand-total-tooltip" position="top" className="text-xs max-w-md" />
              <div 
                className="grand-total-tooltip bg-white bg-opacity-20 rounded-lg p-3 mb-2 cursor-help border-2 border-white border-opacity-30"
                data-pr-tooltip={`Final calculated total: Inner Volume (${formatNumber(currentStepData.innerTotal, 1)} bbl) + Outer Volume (${formatNumber(currentStepData.outerTotal, 1)} bbl) = ${formatNumber(currentStepData.grandTotal, 1)} bbl. This is the total circulated mud volume for the wellbore.`}
              >
                <p className="text-4xl font-bold">{formatNumber(currentStepData.grandTotal, 1)} bbl</p>
              </div>
              <p className="text-xs text-white text-opacity-90 font-medium">
                {formatNumber(currentStepData.innerTotal, 1)} (Inner) + {formatNumber(currentStepData.outerTotal, 1)} (Outer)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-200">
        <Button
          label="Previous"
          icon="pi pi-chevron-left"
          onClick={prevStep}
          disabled={currentStep === 0}
          className="p-button-secondary"
        />

        <div className="text-sm text-slate-600">
          {currentStep === steps.length - 1 ? 'Calculation Complete!' : 'Continue to next step'}
        </div>

        <Button
          label="Next"
          icon="pi pi-chevron-right"
          iconPos="right"
          onClick={nextStep}
          disabled={currentStep === steps.length - 1}
        />
      </div>
    </Card>
  );
}
