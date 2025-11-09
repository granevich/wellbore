import React from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Card } from 'primereact/card';
import { formatNumber } from '../utils/calculations';

export default function ResultsTable({ results }) {
  return (
    <Card>
      <div className="flex items-center space-x-2 mb-6">
        <i className="pi pi-table text-xl text-slate-700"></i>
        <h3 className="text-lg font-semibold text-slate-900">Detailed Calculations</h3>
      </div>

      <Accordion multiple activeIndex={[0, 1]}>
        {/* Inner Geometry Table */}
        <AccordionTab header="Inner Geometry Calculations" className="vida-border-blue">
          <DataTable value={results.innerCalculations} stripedRows>
            <Column field="componentType" header="Component" />
            <Column 
              header="Depth Range (ft)" 
              body={(rowData) => `${rowData.topDepth} - ${rowData.bottomDepth}`}
            />
            <Column 
              field="innerDiameter" 
              header="ID (in)" 
              body={(rowData) => formatNumber(rowData.innerDiameter, 3)}
            />
            <Column 
              field="capacity" 
              header="Capacity (bbl/ft)" 
              body={(rowData) => formatNumber(rowData.capacity, 4)}
            />
            <Column 
              field="length" 
              header="Length (ft)" 
              body={(rowData) => formatNumber(rowData.length, 0)}
            />
            <Column 
              field="pipeVolume" 
              header="Pipe Volume (bbl)" 
              body={(rowData) => formatNumber(rowData.pipeVolume, 1)}
            />
            <Column 
              field="shoeTrackVolume" 
              header="Shoe Track (bbl)" 
              body={(rowData) => formatNumber(rowData.shoeTrackVolume, 1)}
            />
            <Column 
              field="totalVolume" 
              header="Total (bbl)" 
              body={(rowData) => <strong>{formatNumber(rowData.totalVolume, 1)}</strong>}
            />
          </DataTable>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-vida-chart-blue">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-vida-gray-900">Total Inner Volume:</span>
              <span className="text-xl font-bold" style={{color: '#0066CC'}}>
                {formatNumber(results.totalInnerVolume, 1)} bbl
              </span>
            </div>
          </div>
        </AccordionTab>

        {/* Outer Geometry Table */}
        <AccordionTab header="Outer Geometry Calculations" className="vida-border-green">
          <DataTable value={results.outerCalculations} stripedRows>
            <Column field="componentType" header="Component" />
            <Column 
              header="Depth Range (ft)" 
              body={(rowData) => `${rowData.topDepth} - ${rowData.bottomDepth}`}
            />
            <Column 
              header="Outer/Hole Ø (in)" 
              body={(rowData) => formatNumber(rowData.prevCasingID || rowData.holeDiameter, 3)}
            />
            <Column 
              field="currentPipeOD" 
              header="Pipe OD (in)" 
              body={(rowData) => formatNumber(rowData.currentPipeOD, 3)}
            />
            <Column 
              header="Base Cap. (bbl/ft)" 
              body={(rowData) => formatNumber(rowData.baseCapacity || rowData.capacity, 4)}
            />
            <Column 
              header="Excess (%)" 
              body={(rowData) => rowData.annularExcess ? formatNumber(rowData.annularExcess, 0) : '-'}
            />
            <Column 
              header="Eff. Length (ft)" 
              body={(rowData) => (
                <>
                  {formatNumber(rowData.effectiveLength || rowData.length, 0)}
                  {rowData.ratholeLength > 0 && (
                    <span className="text-xs text-orange-600 ml-1">
                      (-{formatNumber(rowData.ratholeLength, 0)} rathole)
                    </span>
                  )}
                </>
              )}
            />
            <Column 
              field="volume" 
              header="Volume (bbl)" 
              body={(rowData) => <strong>{formatNumber(rowData.volume, 1)}</strong>}
            />
          </DataTable>
          <div className="mt-4 p-3 bg-green-50 rounded-lg border-l-4 border-vida-chart-green">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-vida-gray-900">Total Outer Volume:</span>
              <span className="text-xl font-bold" style={{color: '#00A651'}}>
                {formatNumber(results.totalOuterVolume, 1)} bbl
              </span>
            </div>
          </div>
        </AccordionTab>
      </Accordion>

      {/* Grand Total */}
      <div className="mt-6 p-4 bg-gradient-to-r from-red-50 to-red-100 rounded-lg border-2 border-vida-primary">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-vida-gray-900">Total Circulated Volume:</span>
          <span className="text-2xl font-bold text-vida-primary">
            {formatNumber(results.totalCirculatedVolume, 1)} bbl
          </span>
        </div>
      </div>
    </Card>
  );
}
