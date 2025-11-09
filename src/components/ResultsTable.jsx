import React from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Card } from 'primereact/card';
import { formatNumber } from '../utils/calculations';

export default function ResultsTable({ results }) {
  return (
    <Card className="bg-gradient-to-r from-vida-gray-900 via-vida-gray-800 to-vida-gray-900 border-2 border-vida-primary shadow-2xl">
      <div className="flex items-center space-x-2 mb-6">
        <i className="pi pi-table text-xl text-vida-primary"></i>
        <h3 className="text-lg font-bold text-white">Detailed Calculations</h3>
      </div>

      <Accordion 
        multiple 
        activeIndex={[0, 1]}
        className="dark-accordion"
      >
        {/* Inner Geometry Table */}
        <AccordionTab 
          header={
            <div className="flex items-center gap-2">
              <i className="pi pi-arrow-down text-blue-400"></i>
              <span className="font-bold">Inner Geometry Calculations</span>
            </div>
          }
          className="dark-accordion-tab"
        >
          <DataTable 
            value={results.innerCalculations} 
            stripedRows
            className="dark-datatable"
          >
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
          <div className="mt-4 p-3 bg-white bg-opacity-10 rounded-lg border-l-4 border-blue-400 backdrop-blur-sm">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-white">Total Inner Volume:</span>
              <span className="text-xl font-bold text-blue-400">
                {formatNumber(results.totalInnerVolume, 1)} bbl
              </span>
            </div>
          </div>
        </AccordionTab>

        {/* Outer Geometry Table */}
        <AccordionTab 
          header={
            <div className="flex items-center gap-2">
              <i className="pi pi-arrow-up text-green-400"></i>
              <span className="font-bold">Outer Geometry Calculations</span>
            </div>
          }
          className="dark-accordion-tab"
        >
          <DataTable 
            value={results.outerCalculations} 
            stripedRows
            className="dark-datatable"
          >
            <Column field="componentType" header="Outer Type" />
            <Column 
              field="innerComponent"
              header="Inner String" 
              body={(rowData) => (
                <span className="text-blue-400 font-semibold">
                  {rowData.innerComponent || '-'}
                </span>
              )}
            />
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
          <div className="mt-4 p-3 bg-white bg-opacity-10 rounded-lg border-l-4 border-green-400 backdrop-blur-sm">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-white">Total Outer Volume:</span>
              <span className="text-xl font-bold text-green-400">
                {formatNumber(results.totalOuterVolume, 1)} bbl
              </span>
            </div>
          </div>
        </AccordionTab>
      </Accordion>

      {/* Grand Total - Dark Theme */}
      <div className="mt-6 p-4 bg-white bg-opacity-10 rounded-lg border-2 border-vida-primary backdrop-blur-sm">
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-white">Total Circulated Volume:</span>
          <span className="text-2xl font-bold text-vida-primary">
            {formatNumber(results.totalCirculatedVolume, 1)} bbl
          </span>
        </div>
      </div>
    </Card>
  );
}
