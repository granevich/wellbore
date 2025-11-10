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
    <Card className="bg-gradient-to-r from-vida-gray-900 via-vida-gray-800 to-vida-gray-900 border-2 border-vida-primary shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white">Step-by-Step Calculation</h3>
        <div className="flex items-center gap-2">
          <Button
            label={autoPlay ? 'Pause' : 'Auto Play'}
            icon="pi pi-play"
            onClick={() => setAutoPlay(!autoPlay)}
            className={autoPlay ? 'p-button-warning' : ''}
          />
          <Button
            icon="pi pi-refresh"
            onClick={reset}
            className="p-button-secondary"
            tooltip="Reset"
          />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-700">
            Step {currentStep + 1} of {steps.length}
          </span>
          <span className="text-sm text-slate-600">
            {Math.round(((currentStep + 1) / steps.length) * 100)}% Complete
          </span>
        </div>
        <ProgressBar 
          value={((currentStep + 1) / steps.length) * 100} 
          showValue={false}
        />
      </div>

      {/* Step Content */}
      <div className="min-h-[400px]">
        {/* Intro Step */}
        {currentStepData.type === 'intro' && (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-vida-primary" />
            </div>
            <h4 className="text-2xl font-bold text-slate-900 mb-3">{currentStepData.title}</h4>
            <p className="text-lg text-slate-600 mb-6">{currentStepData.description}</p>
            <div className="bg-red-50 border-2 border-vida-primary rounded-lg p-6 max-w-md mx-auto">
              <p className="text-sm text-vida-gray-600 mb-2">Formula:</p>
              <p className="text-xl font-mono font-semibold text-vida-primary">{currentStepData.formula}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mt-6">
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600">Inner Segments</p>
                <p className="text-2xl font-bold text-slate-900">{currentStepData.data.innerCount}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600">Outer Segments</p>
                <p className="text-2xl font-bold text-slate-900">{currentStepData.data.outerCount}</p>
              </div>
            </div>
          </div>
        )}

        {/* Inner/Outer Calculation Steps */}
        {(currentStepData.type === 'inner' || currentStepData.type === 'outer') && (
          <div>
            <div className={`${
              currentStepData.type === 'inner' ? 'bg-blue-50 border-blue-200' : 'bg-green-50 border-green-200'
            } border-2 rounded-lg p-4 mb-6`}>
              <h4 className="text-lg font-bold text-slate-900 mb-2">{currentStepData.title}</h4>
              <p className="text-slate-700 mb-2">{currentStepData.description}</p>
              
              {/* Segment explanation */}
              {currentStepData.segmentExplanation && (
                <div className="bg-white border-l-4 border-yellow-400 p-3 mb-3 rounded">
                  <p className="text-sm text-slate-700">
                    <span className="font-semibold text-yellow-700">Why this segment? </span>
                    {currentStepData.segmentExplanation}
                  </p>
                </div>
              )}
              
              <div className="flex items-center space-x-4 text-sm text-slate-600">
                <span className="bg-gray-100 px-2 py-1 rounded border border-gray-300">
                  <strong>Component:</strong> {currentStepData.component}
                  <span className="ml-1 text-xs text-gray-500">(from data)</span>
                </span>
                {currentStepData.innerString && (
                  <span className="bg-gray-100 px-2 py-1 rounded border border-gray-300">
                    <strong>Inner String:</strong> {currentStepData.innerString}
                    <span className="ml-1 text-xs text-gray-500">(from data)</span>
                  </span>
                )}
                <span className="bg-gray-100 px-2 py-1 rounded border border-gray-300">
                  <strong>Depth:</strong> {currentStepData.depth}
                  <span className="ml-1 text-xs text-gray-500">(from data)</span>
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {currentStepData.steps.map((step, idx) => (
                <div key={idx} className="bg-slate-50 rounded-lg p-4 border-l-4 border-slate-400">
                  <p className="font-semibold text-slate-900 mb-2">{step.label}</p>
                  
                  {/* Step explanation */}
                  {step.explanation && (
                    <div className="bg-blue-50 border border-blue-200 rounded p-2 mb-3">
                      <p className="text-xs text-blue-800">
                        <span className="font-semibold">ℹ️ Explanation: </span>
                        {step.explanation}
                      </p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-slate-600 mb-1">Formula:</p>
                      <p className="text-sm font-mono text-slate-800">{step.formula}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 mb-1">Calculation:</p>
                      <p className="text-sm font-mono text-slate-800">{step.calculation}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs text-slate-600">Result:</p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                          🧮 Calculated
                        </span>
                      </div>
                      <Tooltip target={`.result-tooltip-${currentStep}-${idx}`} position="top" className="text-xs max-w-md" />
                      <p 
                        className={`result-tooltip-${currentStep}-${idx} text-lg font-bold text-vida-primary bg-purple-50 px-2 py-1 rounded border-2 border-purple-200 cursor-help`}
                        data-pr-tooltip={step.tooltip}
                      >
                        {step.result}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {currentStepData.shoeTrack && (
                <div className="bg-orange-50 rounded-lg p-4 border-l-4 border-orange-400">
                  <p className="font-semibold text-slate-900 mb-2">{currentStepData.shoeTrack.label}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-600 mb-1">Formula:</p>
                      <p className="text-sm font-mono text-slate-800">{currentStepData.shoeTrack.formula}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs text-slate-600">Result:</p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                          🧮 Calculated
                        </span>
                      </div>
                      <Tooltip target=".shoetrack-result-tooltip" position="top" className="text-xs max-w-md" />
                      <p 
                        className="shoetrack-result-tooltip text-lg font-bold text-orange-900 bg-purple-50 px-2 py-1 rounded border-2 border-purple-200 cursor-help"
                        data-pr-tooltip={currentStepData.shoeTrack.tooltip}
                      >
                        {currentStepData.shoeTrack.result}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className={`${
                currentStepData.type === 'inner' ? 'bg-blue-100 border-blue-300' : 'bg-green-100 border-green-300'
              } border-2 rounded-lg p-4`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-semibold text-slate-900">Segment Total Volume:</span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-purple-600 text-white shadow-lg">
                      🧮 CALCULATED VALUE
                    </span>
                  </div>
                  <Tooltip target=".segment-total-tooltip" position="top" className="text-xs max-w-md" />
                  <span 
                    className="segment-total-tooltip text-2xl font-bold text-slate-900 bg-purple-50 px-4 py-2 rounded-lg border-4 border-purple-300 shadow-md cursor-help"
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
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="text-2xl font-bold text-slate-900 mb-2">{currentStepData.title}</h4>
              <p className="text-lg text-slate-600">{currentStepData.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-blue-50 rounded-lg p-6">
                <h5 className="text-lg font-semibold text-blue-900 mb-4">Inner Geometry</h5>
                <div className="space-y-2">
                  {currentStepData.breakdown.inner.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm text-slate-700">{item.name}</span>
                      <span className="font-semibold text-slate-900">{formatNumber(item.volume, 1)} bbl</span>
                    </div>
                  ))}
                  <div className="border-t-2 border-blue-200 pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-blue-900">Total Inner:</span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                          🧮 Calculated
                        </span>
                      </div>
                      <Tooltip target=".inner-total-tooltip" position="top" className="text-xs max-w-md" />
                      <span 
                        className="inner-total-tooltip text-xl font-bold text-blue-900 bg-purple-50 px-3 py-1 rounded border-2 border-purple-300 cursor-help"
                        data-pr-tooltip={`Sum of all inner geometry volumes: ${currentStepData.breakdown.inner.map(i => `${i.name} (${formatNumber(i.volume, 1)} bbl)`).join(' + ')} = ${formatNumber(currentStepData.innerTotal, 1)} bbl`}
                      >
                        {formatNumber(currentStepData.innerTotal, 1)} bbl
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-6">
                <h5 className="text-lg font-semibold text-green-900 mb-4">Outer Geometry</h5>
                <div className="space-y-2">
                  {currentStepData.breakdown.outer.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm text-slate-700">{item.name}</span>
                      <span className="font-semibold text-slate-900">{formatNumber(item.volume, 1)} bbl</span>
                    </div>
                  ))}
                  <div className="border-t-2 border-green-200 pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-green-900">Total Outer:</span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                          🧮 Calculated
                        </span>
                      </div>
                      <Tooltip target=".outer-total-tooltip" position="top" className="text-xs max-w-md" />
                      <span 
                        className="outer-total-tooltip text-xl font-bold text-green-900 bg-purple-50 px-3 py-1 rounded border-2 border-purple-300 cursor-help"
                        data-pr-tooltip={`Sum of all outer geometry (annular) volumes: ${currentStepData.breakdown.outer.map(o => `${o.name} (${formatNumber(o.volume, 1)} bbl)`).join(' + ')} = ${formatNumber(currentStepData.outerTotal, 1)} bbl`}
                      >
                        {formatNumber(currentStepData.outerTotal, 1)} bbl
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-vida-primary to-vida-primary-dark rounded-xl p-6 text-white text-center shadow-lg border-4 border-purple-400">
              <div className="flex items-center justify-center gap-3 mb-2">
                <p className="text-lg">Total Circulated Volume</p>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-purple-600 text-white shadow-lg animate-pulse">
                  🧮 FINAL CALCULATED VALUE
                </span>
              </div>
              <Tooltip target=".grand-total-tooltip" position="top" className="text-xs max-w-md" />
              <div 
                className="grand-total-tooltip bg-white bg-opacity-20 rounded-lg p-4 mb-2 cursor-help"
                data-pr-tooltip={`Final calculated total: Inner Volume (${formatNumber(currentStepData.innerTotal, 1)} bbl) + Outer Volume (${formatNumber(currentStepData.outerTotal, 1)} bbl) = ${formatNumber(currentStepData.grandTotal, 1)} bbl. This is the total circulated mud volume for the wellbore.`}
              >
                <p className="text-5xl font-bold">{formatNumber(currentStepData.grandTotal, 1)} bbl</p>
              </div>
              <p className="text-red-100">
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
