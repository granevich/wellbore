import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Layers } from 'lucide-react';

export default function DepthProfile({ results }) {
  // Combine inner and outer calculations by depth
  const depthData = [];
  
  // Add inner segments
  results.innerCalculations.forEach(calc => {
    depthData.push({
      depth: `${calc.topDepth}-${calc.bottomDepth} ft`,
      type: calc.componentType,
      innerVolume: parseFloat(calc.totalVolume.toFixed(1)),
      outerVolume: 0,
      sortKey: calc.topDepth
    });
  });
  
  // Add outer segments
  results.outerCalculations.forEach(calc => {
    const existing = depthData.find(d => 
      d.sortKey === calc.topDepth || 
      (calc.topDepth >= d.sortKey && calc.topDepth < (d.sortKey + 10000))
    );
    
    if (existing) {
      existing.outerVolume = parseFloat(calc.volume.toFixed(1));
    } else {
      depthData.push({
        depth: `${calc.topDepth}-${calc.bottomDepth} ft`,
        type: calc.componentType,
        innerVolume: 0,
        outerVolume: parseFloat(calc.volume.toFixed(1)),
        sortKey: calc.topDepth
      });
    }
  });
  
  // Sort by depth
  depthData.sort((a, b) => a.sortKey - b.sortKey);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
          <p className="font-semibold text-slate-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value} bbl
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center space-x-2 mb-4">
        <Layers className="w-5 h-5 text-slate-700" />
        <h3 className="text-lg font-semibold text-slate-900">Volume by Depth</h3>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={depthData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="depth" 
            angle={-45}
            textAnchor="end"
            height={80}
            tick={{ fontSize: 11 }}
          />
          <YAxis label={{ value: 'Volume (bbl)', angle: -90, position: 'insideLeft' }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="innerVolume" name="Inner Volume" fill="#3b82f6" />
          <Bar dataKey="outerVolume" name="Outer Volume" fill="#10b981" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
