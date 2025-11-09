import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Play, RotateCcw, CheckCircle } from 'lucide-react';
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
    steps.push({
      title: `Inner Geometry - Segment ${index + 1}`,
      type: 'inner',
      description: `Calculate volume for ${calc.componentType}`,
      component: calc.componentType,
      depth: `${calc.topDepth} - ${calc.bottomDepth} ft`,
      steps: [
        {
          label: 'Step 1: Calculate Capacity',
          formula: 'Capacity = ID² / 1029.4',
          calculation: `(${formatNumber(calc.innerDiameter, 3)})² / 1029.4`,
          result: `${formatNumber(calc.capacity, 4)} bbl/ft`
        },
        {
          label: 'Step 2: Determine Length',
          formula: 'Length = Bottom - Top',
          calculation: `${calc.bottomDepth} - ${calc.topDepth}`,
          result: `${formatNumber(calc.length, 0)} ft`
        },
        {
          label: 'Step 3: Calculate Volume',
          formula: 'Volume = Capacity × Length',
          calculation: `${formatNumber(calc.capacity, 4)} × ${formatNumber(calc.length, 0)}`,
          result: `${formatNumber(calc.pipeVolume, 1)} bbl`
        }
      ],
      shoeTrack: calc.shoeTrackVolume > 0 ? {
        label: 'Step 4: Add Shoe Track',
        formula: 'Shoe Track Volume',
        result: `${formatNumber(calc.shoeTrackVolume, 1)} bbl`
      } : null,
      total: calc.totalVolume,
      data: calc
    });
  });

  // Outer geometry steps
  results.outerCalculations.forEach((calc, index) => {
    const isOpenHole = calc.componentType === 'Open Hole';
    
    const calcSteps = [
      {
        label: 'Step 1: Calculate Base Capacity',
        formula: isOpenHole 
          ? 'Capacity = (Hole_Ø² - Pipe_OD²) / 1029.4'
          : 'Capacity = (Casing_ID² - Pipe_OD²) / 1029.4',
        calculation: `(${formatNumber(calc.holeDiameter || calc.prevCasingID, 3)}² - ${formatNumber(calc.currentPipeOD, 3)}²) / 1029.4`,
        result: `${formatNumber(calc.baseCapacity || calc.capacity, 4)} bbl/ft`
      }
    ];

    if (isOpenHole && calc.excessFactor > 1) {
      calcSteps.push({
        label: 'Step 2: Apply Excess Factor',
        formula: 'Effective Capacity = Base × (1 + Excess%/100)',
        calculation: `${formatNumber(calc.baseCapacity, 4)} × ${formatNumber(calc.excessFactor, 2)}`,
        result: `${formatNumber(calc.effectiveCapacity, 4)} bbl/ft`
      });
    }

    const lengthStep = {
      label: isOpenHole && calc.excessFactor > 1 ? 'Step 3: Determine Length' : 'Step 2: Determine Length',
      formula: 'Length = Bottom - Top',
      calculation: `${calc.bottomDepth} - ${calc.topDepth}`,
      result: `${formatNumber(calc.effectiveLength || calc.length, 0)} ft`
    };

    if (calc.ratholeLength > 0) {
      lengthStep.formula += ' - Rathole';
      lengthStep.calculation += ` - ${calc.ratholeLength}`;
    }

    calcSteps.push(lengthStep);

    calcSteps.push({
      label: `Step ${calcSteps.length + 1}: Calculate Volume`,
      formula: 'Volume = Capacity × Length',
      calculation: `${formatNumber(calc.effectiveCapacity || calc.capacity, 4)} × ${formatNumber(calc.effectiveLength || calc.length, 0)}`,
      result: `${formatNumber(calc.volume, 1)} bbl`
    });

    steps.push({
      title: `Outer Geometry - Segment ${index + 1}`,
      type: 'outer',
      description: `Calculate annular volume for ${calc.componentType}`,
      component: calc.componentType,
      depth: `${calc.topDepth} - ${calc.bottomDepth} ft`,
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
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-slate-900">Step-by-Step Calculation</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setAutoPlay(!autoPlay)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              autoPlay 
                ? 'bg-vida-chart-orange text-white hover:bg-orange-700' 
                : 'bg-vida-primary text-white hover:bg-vida-primary-dark'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>{autoPlay ? 'Pause' : 'Auto Play'}</span>
          </button>
          <button
            onClick={reset}
            className="p-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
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
        <div className="w-full bg-vida-gray-200 rounded-full h-2">
          <div
            className="bg-vida-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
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
              <div className="flex items-center space-x-4 text-sm text-slate-600">
                <span><strong>Component:</strong> {currentStepData.component}</span>
                <span><strong>Depth:</strong> {currentStepData.depth}</span>
              </div>
            </div>

            <div className="space-y-4">
              {currentStepData.steps.map((step, idx) => (
                <div key={idx} className="bg-slate-50 rounded-lg p-4 border-l-4 border-slate-400">
                  <p className="font-semibold text-slate-900 mb-2">{step.label}</p>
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
                      <p className="text-xs text-slate-600 mb-1">Result:</p>
                      <p className="text-lg font-bold text-vida-primary">{step.result}</p>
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
                      <p className="text-xs text-slate-600 mb-1">Result:</p>
                      <p className="text-lg font-bold text-orange-900">{currentStepData.shoeTrack.result}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className={`${
                currentStepData.type === 'inner' ? 'bg-blue-100 border-blue-300' : 'bg-green-100 border-green-300'
              } border-2 rounded-lg p-4`}>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-slate-900">Segment Total Volume:</span>
                  <span className="text-2xl font-bold text-slate-900">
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
                      <span className="font-semibold text-blue-900">Total Inner:</span>
                      <span className="text-xl font-bold text-blue-900">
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
                      <span className="font-semibold text-green-900">Total Outer:</span>
                      <span className="text-xl font-bold text-green-900">
                        {formatNumber(currentStepData.outerTotal, 1)} bbl
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-vida-primary to-vida-primary-dark rounded-xl p-6 text-white text-center shadow-lg">
              <p className="text-lg mb-2">Total Circulated Volume</p>
              <p className="text-4xl font-bold mb-2">{formatNumber(currentStepData.grandTotal, 1)} bbl</p>
              <p className="text-red-100">
                {formatNumber(currentStepData.innerTotal, 1)} (Inner) + {formatNumber(currentStepData.outerTotal, 1)} (Outer)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-200">
        <button
          onClick={prevStep}
          disabled={currentStep === 0}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
            currentStep === 0
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <div className="text-sm text-slate-600">
          {currentStep === steps.length - 1 ? 'Calculation Complete!' : 'Continue to next step'}
        </div>

        <button
          onClick={nextStep}
          disabled={currentStep === steps.length - 1}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
            currentStep === steps.length - 1
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-vida-primary text-white hover:bg-vida-primary-dark'
          }`}
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
